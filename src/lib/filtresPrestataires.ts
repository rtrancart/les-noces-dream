/**
 * État des filtres de la page de résultats prestataires.
 *
 * Source de vérité unique : l'URL. Ce module ne fait aucun appel réseau, il
 * convertit l'URL en état typé et inversement, et porte les règles de
 * visibilité des filtres (seuil de fiches renseignées).
 *
 * Règles métier :
 *  - ET entre deux champs différents, OU entre les options d'un même champ ;
 *  - une fiche sans prix n'est exclue que si un budget est choisi ;
 *  - un filtre (ou un tri) dont moins de SEUIL_FILTRE_VISIBLE fiches de la
 *    catégorie ont la donnée est masqué, et réapparaît dès que les données
 *    arrivent.
 */

export const SEUIL_FILTRE_VISIBLE = 5;
export const LOT_RESULTATS = 24;
export const RAYONS = [25, 50, 100] as const;

export type TriResultats = "pertinence" | "note" | "prix_asc" | "distance";

export interface VilleRecherche {
  lat: number;
  lng: number;
  radius: number;
  label: string;
}

/** Une fourchette de prix : borne haute absente = sans plafond. */
export interface FourchetteBudget {
  min: number;
  max: number | null;
}

export const BUDGETS: { id: string; label: string; fourchette: FourchetteBudget }[] = [
  { id: "0-1000", label: "Moins de 1 000 €", fourchette: { min: 0, max: 1000 } },
  { id: "1000-2000", label: "1 000 – 2 000 €", fourchette: { min: 1000, max: 2000 } },
  { id: "2000-3500", label: "2 000 – 3 500 €", fourchette: { min: 2000, max: 3500 } },
  { id: "3500-", label: "Plus de 3 500 €", fourchette: { min: 3500, max: null } },
];

export interface EtatFiltres {
  tri: TriResultats;
  zones: string[];
  ville: VilleRecherche | null;
  /** Identifiant de fourchette dans BUDGETS, ou null. */
  budget: string | null;
  noteMin: number | null;
  avecAvis: boolean;
  /** clé de champ → valeurs choisies (tableau) ou booléen. */
  champs: Record<string, string[] | boolean>;
}

export const FILTRES_INITIAUX: EtatFiltres = {
  tri: "pertinence",
  zones: [],
  ville: null,
  budget: null,
  noteMin: null,
  avecAvis: false,
  champs: {},
};

export interface ChampFiltreDef {
  cle: string;
  label: string;
  type_champ: string;
  options_liste: string[] | null;
  filtre_rapide: boolean;
  ordre_affichage: number;
}

/** Clés d'URL réservées : tout le reste est un champ de catégorie. */
const CLES_RESERVEES = new Set(["tri", "lieu", "ville", "rayon", "budget", "note", "avis", "page"]);

const TRIS: TriResultats[] = ["pertinence", "note", "prix_asc", "distance"];

function liste(value: string | null): string[] {
  if (!value) return [];
  return value.split(",").map((v) => v.trim()).filter(Boolean);
}

export function lireVille(brut: string | null): VilleRecherche | null {
  if (!brut) return null;
  const parts = brut.split(",");
  if (parts.length < 4) return null;
  const lat = Number.parseFloat(parts[0]);
  const lng = Number.parseFloat(parts[1]);
  const radius = Number.parseInt(parts[2], 10);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || !Number.isFinite(radius)) return null;
  return { lat, lng, radius, label: decodeURIComponent(parts.slice(3).join(",")) };
}

export function ecrireVille(ville: VilleRecherche): string {
  return `${ville.lat},${ville.lng},${ville.radius},${encodeURIComponent(ville.label)}`;
}

export function lireFiltres(params: URLSearchParams): EtatFiltres {
  const triBrut = params.get("tri") as TriResultats | null;
  const noteBrut = Number.parseFloat(params.get("note") ?? "");
  const champs: EtatFiltres["champs"] = {};

  for (const [cle, valeur] of params.entries()) {
    if (CLES_RESERVEES.has(cle)) continue;
    if (valeur === "1") {
      champs[cle] = true;
      continue;
    }
    // Paramètres répétés : une option contenant une virgule reste entière.
    if (!valeur) continue;
    const courant = champs[cle];
    champs[cle] = [...(Array.isArray(courant) ? courant : []), valeur];
  }

  return {
    tri: triBrut && TRIS.includes(triBrut) ? triBrut : "pertinence",
    zones: liste(params.get("lieu")),
    ville: lireVille(params.get("ville")),
    budget: params.get("budget") || null,
    noteMin: Number.isFinite(noteBrut) ? noteBrut : null,
    avecAvis: params.get("avis") === "1",
    champs,
  };
}

export function ecrireFiltres(etat: EtatFiltres, base?: URLSearchParams): URLSearchParams {
  const params = new URLSearchParams(base);
  // Tout paramètre sauf le rayon de la route est réécrit : un filtre retiré
  // doit disparaître de l'adresse, y compris quand il n'est plus dans l'état.
  for (const cle of [...params.keys()]) {
    if (cle !== "rayon") params.delete(cle);
  }

  if (etat.tri !== "pertinence") params.set("tri", etat.tri);
  if (etat.ville) params.set("ville", ecrireVille(etat.ville));
  else if (etat.zones.length) params.set("lieu", etat.zones.join(","));
  if (etat.budget) params.set("budget", etat.budget);
  if (etat.noteMin != null) params.set("note", String(etat.noteMin));
  if (etat.avecAvis) params.set("avis", "1");

  for (const [cle, valeur] of Object.entries(etat.champs)) {
    if (typeof valeur === "boolean") {
      if (valeur) params.set(cle, "1");
    } else if (valeur.length) {
      for (const v of valeur) params.append(cle, v);
    }
  }
  return params;
}

/* ──────────────── Visibilité (seuil de 5 fiches) ──────────────── */

export function champVisible(nbChamp: number): boolean {
  return nbChamp >= SEUIL_FILTRE_VISIBLE;
}

export function optionDisponible(nb: number): boolean {
  return nb > 0;
}

export function budgetVisible(nbAvecPrix: number): boolean {
  return nbAvecPrix >= SEUIL_FILTRE_VISIBLE;
}

export function noteVisible(nbAvecNote: number): boolean {
  return nbAvecNote >= SEUIL_FILTRE_VISIBLE;
}

export function trisDisponibles(nbAvecPrix: number, nbAvecNote: number, lieuChoisi: boolean): TriResultats[] {
  const tris: TriResultats[] = ["pertinence"];
  if (noteVisible(nbAvecNote)) tris.push("note");
  if (budgetVisible(nbAvecPrix)) tris.push("prix_asc");
  if (lieuChoisi) tris.push("distance");
  return tris;
}

export const LIBELLES_TRI: Record<TriResultats, string> = {
  pertinence: "Pertinence",
  note: "Mieux notés",
  prix_asc: "Prix croissant",
  distance: "Plus proches",
};

/* ──────────────── Comptage et retrait ──────────────── */

export function nbFiltresActifs(etat: EtatFiltres): number {
  return (
    Object.values(etat.champs).filter((v) => (typeof v === "boolean" ? v : v.length > 0)).length +
    (etat.budget ? 1 : 0) +
    (etat.noteMin != null ? 1 : 0) +
    (etat.avecAvis ? 1 : 0) +
    (etat.zones.length || etat.ville ? 1 : 0)
  );
}

/** Ordre de repli quand l'utilisateur recharge une URL déjà filtrée. */
const ORDRE_RETRAIT = ["budget", "noteMin", "avecAvis", "zones"] as const;

/**
 * Retire un filtre pour sortir d'un état vide. La clé du dernier filtre posé
 * est privilégiée ; à défaut, on retire dans un ordre déterministe.
 */
export function retirerDernierFiltre(etat: EtatFiltres, derniereCle?: string | null): EtatFiltres {
  const prochain: EtatFiltres = { ...etat, champs: { ...etat.champs } };
  const clesChamps = Object.keys(prochain.champs);
  const cible = derniereCle ?? (clesChamps.length ? clesChamps[clesChamps.length - 1] : null);

  if (cible && cible in prochain.champs) {
    delete prochain.champs[cible];
    return prochain;
  }
  if (cible === "budget" && prochain.budget) return { ...prochain, budget: null };
  if (cible === "noteMin" && prochain.noteMin != null) return { ...prochain, noteMin: null };
  if (cible === "avecAvis" && prochain.avecAvis) return { ...prochain, avecAvis: false };

  if (clesChamps.length) {
    delete prochain.champs[clesChamps[clesChamps.length - 1]];
    return prochain;
  }
  for (const cle of ORDRE_RETRAIT) {
    if (cle === "budget" && prochain.budget) return { ...prochain, budget: null };
    if (cle === "noteMin" && prochain.noteMin != null) return { ...prochain, noteMin: null };
    if (cle === "avecAvis" && prochain.avecAvis) return { ...prochain, avecAvis: false };
  }
  if (prochain.zones.length || prochain.ville) return { ...prochain, zones: [], ville: null };
  return prochain;
}

/** 25 → 50 → 100 → France entière (lieu retiré). */
export function elargirRayon(etat: EtatFiltres): EtatFiltres {
  if (etat.ville) {
    const index = RAYONS.indexOf(etat.ville.radius as (typeof RAYONS)[number]);
    if (index >= 0 && index < RAYONS.length - 1) {
      return { ...etat, ville: { ...etat.ville, radius: RAYONS[index + 1] } };
    }
    return { ...etat, ville: { ...etat.ville, radius: 200 } };
  }
  return { ...etat, zones: [], ville: null };
}

export function peutElargirRayon(etat: EtatFiltres): boolean {
  return !!etat.ville || etat.zones.length > 0;
}

/* ──────────────── Conversion vers la RPC ──────────────── */

export function fourchetteDe(id: string | null): FourchetteBudget | null {
  return BUDGETS.find((b) => b.id === id)?.fourchette ?? null;
}

export interface ParametresRpc {
  p_zones: string[] | null;
  p_ville_lat: number | null;
  p_ville_lng: number | null;
  p_rayon_km: number | null;
  p_budget_min: number | null;
  p_budget_max: number | null;
  p_note_min: number | null;
  p_avec_avis: boolean;
  p_champs: EtatFiltres["champs"];
  p_tri: TriResultats;
}

export function versParametresRpc(etat: EtatFiltres): ParametresRpc {
  const fourchette = fourchetteDe(etat.budget);
  return {
    p_zones: etat.zones.length ? etat.zones : null,
    p_ville_lat: etat.ville?.lat ?? null,
    p_ville_lng: etat.ville?.lng ?? null,
    p_rayon_km: etat.ville?.radius ?? null,
    p_budget_min: fourchette?.min ?? null,
    p_budget_max: fourchette?.max ?? null,
    p_note_min: etat.noteMin,
    p_avec_avis: etat.avecAvis,
    p_champs: etat.champs,
    p_tri: etat.tri,
  };
}

/** État sans aucun filtre de contenu (le lieu seul ne masque pas le bloc). */
export function aDesFiltres(etat: EtatFiltres): boolean {
  return nbFiltresActifs(etat) > 0 || etat.tri !== "pertinence";
}
