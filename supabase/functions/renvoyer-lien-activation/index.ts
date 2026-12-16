// renvoyer-lien-activation — Écran « Lien déjà utilisé » de /accept-invitation.
//
// Un prestataire invité a consommé son lien mais n'a jamais défini de mot de
// passe : il ne peut ni se connecter ni réutiliser son lien. Sur présentation
// de ce lien (signature vérifiée, jeton bien consommé), on génère un nouveau
// jeton d'invitation — même mécanisme que l'invitation d'origine — et on
// l'envoie à l'adresse du compte. L'adresse n'est jamais renvoyée au navigateur.
//
// Ne modifie pas la fiche prestataire (ni magic_link_envoye_le, qui fixe la
// date limite de l'offre de lancement, ni updated_at, qui entre dans le score).
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.23.8";
import { signInvitationToken, verifyInvitationToken } from "../_shared/invitation-token.ts";

const Body = z.object({ token: z.string().min(20).max(4096) });
const TTL_SECONDS = 60 * 60 * 24 * 7;
// Un lien encore valide créé depuis moins de 10 minutes : on n'en renvoie pas un second (double clic).
const FENETRE_DOUBLON_MS = 10 * 60_000;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  try {
    let raw: unknown;
    try { raw = await req.json(); } catch { return json({ error: "requete_invalide" }, 400); }
    const parsed = Body.safeParse(raw);
    if (!parsed.success) return json({ error: "requete_invalide", details: parsed.error.flatten().fieldErrors }, 400);

    // 1. Le lien présenté doit être authentique et non expiré
    let payload;
    try {
      payload = await verifyInvitationToken(parsed.data.token);
    } catch (e) {
      const msg = String((e as Error)?.message ?? e);
      return json({ error: /exp|expired/i.test(msg) ? "token_expired" : "token_invalid" }, 401);
    }

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } },
    );
    const siteUrl = Deno.env.get("PUBLIC_SITE_URL") ?? "https://lesnoces.net";

    // 2. … et avoir déjà servi (sinon il suffit de l'utiliser)
    const { data: jeton } = await admin
      .from("invitation_tokens")
      .select("jti, user_id, consumed_at")
      .eq("jti", payload.jti)
      .maybeSingle();
    if (!jeton || jeton.user_id !== payload.sub || !jeton.consumed_at) {
      return json({ error: "lien_non_consomme" }, 409);
    }

    // 3. Le compte n'a jamais défini de mot de passe
    const { data: profil } = await admin
      .from("profiles")
      .select("prenom, mot_de_passe_defini_le")
      .eq("id", payload.sub)
      .maybeSingle();
    if (!profil) return json({ error: "compte_indisponible" }, 409);
    if (profil.mot_de_passe_defini_le) return json({ error: "mot_de_passe_existant" }, 409);

    // 4. La fiche existe toujours et n'est pas archivée
    const { data: presta } = await admin
      .from("prestataires")
      .select("id, nom_commercial, origine, statut")
      .eq("id", payload.presta_id)
      .eq("user_id", payload.sub)
      .maybeSingle();
    if (!presta || presta.statut === "archive") return json({ error: "compte_indisponible" }, 409);

    // 5. Double clic : un lien tout juste envoyé suffit
    const { data: recent } = await admin
      .from("invitation_tokens")
      .select("jti")
      .eq("user_id", payload.sub)
      .is("consumed_at", null)
      .gt("expires_at", new Date().toISOString())
      .gt("created_at", new Date(Date.now() - FENETRE_DOUBLON_MS).toISOString())
      .limit(1);
    if (recent && recent.length > 0) return json({ success: true, deja_envoye: true });

    // 6. Adresse du compte (jamais renvoyée au navigateur)
    const { data: userResp, error: userErr } = await admin.auth.admin.getUserById(payload.sub);
    const email = userResp?.user?.email;
    if (userErr || !email) return json({ error: "compte_indisponible" }, 409);

    // 7. Nouveau jeton + email, comme l'invitation d'origine
    const { token, jti, expiresAt } = await signInvitationToken({
      userId: payload.sub,
      prestataireId: presta.id,
      ttlSeconds: TTL_SECONDS,
    });
    const { error: insertErr } = await admin.from("invitation_tokens").insert({
      jti,
      user_id: payload.sub,
      prestataire_id: presta.id,
      action: "accept_invitation",
      expires_at: expiresAt.toISOString(),
    });
    if (insertErr) throw insertErr;

    const { error: emailErr } = await admin.functions.invoke("send-app-email", {
      body: {
        templateName: presta.origine === "migration" ? "migration_m01_reactivation" : "invitation_prestataire",
        recipientEmail: email,
        idempotencyKey: `renvoi-activation-${jti}`,
        templateData: {
          prenom: profil.prenom ?? null,
          nom_commercial: presta.nom_commercial,
          magic_link: `${siteUrl}/accept-invitation?token=${token}`,
          expiration_heures: Math.round(TTL_SECONDS / 3600),
          charte_url: `${siteUrl}/charte-qualite`,
        },
      },
    });
    if (emailErr) {
      // Le jeton non envoyé ne doit pas bloquer une nouvelle tentative
      await admin.from("invitation_tokens").delete().eq("jti", jti);
      console.error("[renvoyer-lien-activation] email_failed", { presta: presta.id });
      return json({ error: "envoi_impossible" }, 502);
    }

    await admin.from("logs_admin").insert({
      admin_id: payload.sub,
      action: "lien_activation_renvoye",
      entite: "prestataires",
      entite_id: presta.id,
      details: { jti_origine: payload.jti, jti_nouveau: jti, a_la_demande_du_prestataire: true },
    }).then(() => {}, () => {});

    return json({ success: true });
  } catch (e) {
    console.error("[renvoyer-lien-activation] unexpected", String((e as Error)?.message ?? e));
    return json({ error: "erreur_inattendue" }, 500);
  }
});
