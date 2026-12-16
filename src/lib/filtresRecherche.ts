/**
 * Filtres de catégorie sur /recherche.
 *
 * La page /recherche accepte plusieurs catégories ; les filtres propres à une
 * catégorie (budget chiffré, note, champs spécifiques) n'ont de sens que si la
 * sélection désigne UNE seule catégorie : une catégorie mère entière, ou une
 * seule sous-catégorie.
 */
import { lireFiltres, type EtatFiltres } from "@/lib/filtresPrestataires";

export interface CategorieArbre {
  id: string;
  nom: string;
  slug: string;
  children?: { id: string; nom: string; slug: string }[];
}

export interface CategorieUnique {
  mereId: string;
  filleId: string | null;
  nom: string;
}

export function categorieUniqueSelectionnee(
  arbre: CategorieArbre[],
  slugs: string[],
): CategorieUnique | null {
  if (slugs.length === 0) return null;
  const meres = arbre.filter(
    (m) => slugs.includes(m.slug) || (m.children ?? []).some((c) => slugs.includes(c.slug)),
  );
  if (meres.length !== 1) return null;
  const mere = meres[0];
  if (slugs.includes(mere.slug)) return { mereId: mere.id, filleId: null, nom: mere.nom };
  const filles = (mere.children ?? []).filter((c) => slugs.includes(c.slug));
  if (filles.length !== 1) return null;
  return { mereId: mere.id, filleId: filles[0].id, nom: filles[0].nom };
}

export type FiltresCategorie = Pick<EtatFiltres, "budget" | "noteMin" | "avecAvis" | "champs">;

export const SANS_FILTRE_CATEGORIE: FiltresCategorie = {
  budget: null,
  noteMin: null,
  avecAvis: false,
  champs: {},
};

/** `categorie` est un paramètre de /recherche, pas un champ de catégorie. */
export function lireFiltresCategorie(params: URLSearchParams): FiltresCategorie {
  const copie = new URLSearchParams(params);
  copie.delete("categorie");
  const { budget, noteMin, avecAvis, champs } = lireFiltres(copie);
  return { budget, noteMin, avecAvis, champs };
}

export function nbFiltresCategorie(f: FiltresCategorie): number {
  return (
    Object.values(f.champs).filter((v) => (typeof v === "boolean" ? v : v.length > 0)).length +
    (f.budget ? 1 : 0) +
    (f.noteMin != null ? 1 : 0) +
    (f.avecAvis ? 1 : 0)
  );
}
