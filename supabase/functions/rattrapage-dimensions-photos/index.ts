// rattrapage-dimensions-photos — Calcule la largeur et la hauteur des photos
// prestataire déjà en ligne (photo_principale_url + urls_galerie) et les écrit
// dans `prestataires_photos_dimensions`.
//
// - Un appel = un lot (100 photos au plus, budget de temps borné). Aucune
//   auto-relance, aucun cron : on rappelle la fonction tant que `reste` > 0.
// - Reprise possible : le lot suivant est toujours « les photos sans dimensions »
//   (fonction SQL photos_prestataires_a_mesurer). Un appel interrompu ne perd rien.
// - Journal des erreurs : une photo illisible garde une ligne avec `erreur` et
//   `tentatives` ; elle est retentée jusqu'à 3 fois puis laissée de côté.
// - Seuls les premiers octets de chaque image sont téléchargés (requête Range).
// - N'écrit jamais dans `prestataires` : ni score, ni pré-rendu, ni Brevo.
//
// Corps : { "limite"?: 1-100, "dry_run"?: boolean }
// Accès : service_role ou administrateur connecté.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { lireDimensions } from "./dimensions.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const LOT_MAX = 100;
const MAX_TENTATIVES = 3;
const CONCURRENCE = 3;
/** Le stockage limite le débit : un 429 ou un 5xx est retenté après une pause. */
const PAUSES_RETENTE_MS = [1_000, 2_500, 5_000];
const BUDGET_MS = 50_000;
const DELAI_IMAGE_MS = 12_000;
const OCTETS_ENTETE = 256 * 1024;
const OCTETS_MAX = 8 * 1024 * 1024;

interface PhotoAMesurer {
  prestataire_id: string;
  url: string;
  tentatives: number;
  reste: number;
}

async function telecharger(url: string, octets: number | null): Promise<{ donnees: Uint8Array; partiel: boolean }> {
  let res: Response;
  for (let essai = 0; ; essai++) {
    res = await fetch(url, {
      headers: octets ? { Range: `bytes=0-${octets - 1}` } : {},
      signal: AbortSignal.timeout(DELAI_IMAGE_MS),
    });
    const passager = res.status === 429 || res.status >= 500;
    if (!passager || essai >= PAUSES_RETENTE_MS.length) break;
    await res.body?.cancel();
    await new Promise((r) => setTimeout(r, PAUSES_RETENTE_MS[essai]));
  }
  if (!res.ok) {
    await res.body?.cancel();
    throw new Error(`HTTP ${res.status}`);
  }
  // Lecture bornée : certains serveurs ignorent Range et renvoient tout le fichier.
  const plafond = octets ?? OCTETS_MAX;
  const lecteur = res.body!.getReader();
  const morceaux: Uint8Array[] = [];
  let total = 0;
  let coupe = false;
  while (total < plafond) {
    const { done, value } = await lecteur.read();
    if (done) break;
    morceaux.push(value);
    total += value.length;
  }
  if (total >= plafond) {
    coupe = true;
    await lecteur.cancel();
  }
  const donnees = new Uint8Array(Math.min(total, plafond));
  let position = 0;
  for (const m of morceaux) {
    const utile = m.subarray(0, Math.min(m.length, donnees.length - position));
    donnees.set(utile, position);
    position += utile.length;
    if (position >= donnees.length) break;
  }
  return { donnees, partiel: res.status === 206 || coupe };
}

async function mesurer(url: string): Promise<{ largeur: number; hauteur: number }> {
  if (!/^https:\/\//i.test(url)) throw new Error("adresse non https");
  const premier = await telecharger(url, OCTETS_ENTETE);
  let d = lireDimensions(premier.donnees);
  if (!d && premier.partiel) {
    // En-tête plus long que prévu (gros bloc EXIF, AVIF) : on lit le fichier entier.
    const complet = await telecharger(url, null);
    d = lireDimensions(complet.donnees);
  }
  if (!d) throw new Error("format non reconnu ou image illisible");
  return { largeur: d.largeur, hauteur: d.hauteur };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ ok: false, message: "Méthode non autorisée" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const svc = createClient(supabaseUrl, serviceRoleKey);

  // ── Accès : service_role ou administrateur connecté ──────────────────────
  const auth = req.headers.get("Authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  const isServiceRole = token === serviceRoleKey;
  if (!isServiceRole) {
    if (!token) return json({ ok: false, message: "Non autorisé" }, 401);
    const asUser = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: userData } = await asUser.auth.getUser();
    const uid = userData?.user?.id;
    if (!uid) return json({ ok: false, message: "Non autorisé" }, 401);
    const [{ data: isAdmin }, { data: isSuper }] = await Promise.all([
      svc.rpc("has_role", { _user_id: uid, _role: "admin" }),
      svc.rpc("has_role", { _user_id: uid, _role: "super_admin" }),
    ]);
    if (isAdmin !== true && isSuper !== true) {
      return json({ ok: false, message: "Accès réservé aux administrateurs" }, 403);
    }
  }

  // ── Paramètres ────────────────────────────────────────────────────────────
  let body: Record<string, unknown> = {};
  try {
    const brut = await req.text();
    if (brut.trim()) body = JSON.parse(brut);
  } catch {
    return json({ ok: false, message: "Corps JSON invalide" }, 400);
  }
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return json({ ok: false, message: "Corps JSON invalide" }, 400);
  }
  let limite = LOT_MAX;
  if (body.limite !== undefined) {
    if (!Number.isInteger(body.limite) || (body.limite as number) < 1 || (body.limite as number) > LOT_MAX) {
      return json({ ok: false, message: `limite : entier entre 1 et ${LOT_MAX}` }, 400);
    }
    limite = body.limite as number;
  }
  if (body.dry_run !== undefined && typeof body.dry_run !== "boolean") {
    return json({ ok: false, message: "dry_run : booléen attendu" }, 400);
  }
  const dryRun = body.dry_run === true;

  // ── Lot à traiter ─────────────────────────────────────────────────────────
  const debut = Date.now();
  const { data: lot, error: lotError } = await svc.rpc("photos_prestataires_a_mesurer", {
    p_limite: limite,
    p_max_tentatives: MAX_TENTATIVES,
  });
  if (lotError) return json({ ok: false, message: lotError.message }, 500);

  const photos = (lot ?? []) as PhotoAMesurer[];
  const resteAvant = photos.length > 0 ? Number(photos[0].reste) : 0;
  if (dryRun || photos.length === 0) {
    return json({ ok: true, dry_run: dryRun, lot: photos.length, reste: resteAvant, termine: resteAvant === 0 });
  }

  // ── Mesure (concurrence bornée, budget de temps) ──────────────────────────
  const lignes: Record<string, unknown>[] = [];
  const erreurs: { prestataire_id: string; url: string; erreur: string; tentatives: number }[] = [];
  let curseur = 0;
  let nonTraitees = 0;

  const ouvrier = async () => {
    while (curseur < photos.length) {
      const photo = photos[curseur++];
      if (Date.now() - debut > BUDGET_MS) {
        nonTraitees++;
        continue;
      }
      const maintenant = new Date().toISOString();
      try {
        const { largeur, hauteur } = await mesurer(photo.url);
        lignes.push({
          prestataire_id: photo.prestataire_id,
          url: photo.url,
          largeur,
          hauteur,
          erreur: null,
          tentatives: photo.tentatives + 1,
          mesure_le: maintenant,
        });
      } catch (e) {
        const erreur = (e instanceof Error ? e.message : String(e)).slice(0, 300);
        const tentatives = photo.tentatives + 1;
        erreurs.push({ prestataire_id: photo.prestataire_id, url: photo.url, erreur, tentatives });
        lignes.push({
          prestataire_id: photo.prestataire_id,
          url: photo.url,
          largeur: null,
          hauteur: null,
          erreur,
          tentatives,
          mesure_le: maintenant,
        });
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(CONCURRENCE, photos.length) }, ouvrier));

  // ── Écriture ──────────────────────────────────────────────────────────────
  if (lignes.length > 0) {
    const { error: ecritureError } = await svc
      .from("prestataires_photos_dimensions")
      .upsert(lignes, { onConflict: "prestataire_id,url" });
    if (ecritureError) {
      console.error("[rattrapage-dimensions-photos] écriture impossible", ecritureError.message);
      return json({ ok: false, message: ecritureError.message }, 500);
    }
  }

  const mesurees = lignes.length - erreurs.length;
  const abandonnees = erreurs.filter((e) => e.tentatives >= MAX_TENTATIVES).length;
  const reste = Math.max(0, resteAvant - mesurees - abandonnees);
  const bilan = {
    ok: true,
    lot: photos.length,
    mesurees,
    en_erreur: erreurs.length,
    abandonnees,
    non_traitees_budget: nonTraitees,
    reste,
    termine: reste === 0,
    duree_ms: Date.now() - debut,
    erreurs,
  };
  console.log("[rattrapage-dimensions-photos]", JSON.stringify({ ...bilan, erreurs: erreurs.slice(0, 20) }));
  return json(bilan);
});
