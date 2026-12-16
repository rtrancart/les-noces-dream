import { describe, expect, it } from "vitest";
import {
  categorieUniqueSelectionnee,
  lireFiltresCategorie,
  nbFiltresCategorie,
} from "@/lib/filtresRecherche";

const arbre = [
  {
    id: "m1",
    nom: "Photographes & Vidéastes",
    slug: "photographe-videaste",
    children: [
      { id: "f1", nom: "Photographes", slug: "photographe" },
      { id: "f2", nom: "Vidéastes", slug: "videaste" },
    ],
  },
  { id: "m2", nom: "Musiciens & DJ", slug: "musicien-dj", children: [] },
];

describe("filtres de catégorie sur /recherche", () => {
  it("n'affiche aucun filtre sans catégorie", () => {
    expect(categorieUniqueSelectionnee(arbre, [])).toBeNull();
  });

  it("affiche les filtres pour une catégorie mère entière", () => {
    expect(
      categorieUniqueSelectionnee(arbre, ["photographe-videaste", "photographe", "videaste"]),
    ).toEqual({ mereId: "m1", filleId: null, nom: "Photographes & Vidéastes" });
  });

  it("affiche les filtres pour une seule sous-catégorie", () => {
    expect(categorieUniqueSelectionnee(arbre, ["videaste"])).toEqual({
      mereId: "m1",
      filleId: "f2",
      nom: "Vidéastes",
    });
  });

  it("n'affiche aucun filtre quand plusieurs catégories sont choisies", () => {
    expect(categorieUniqueSelectionnee(arbre, ["photographe", "musicien-dj"])).toBeNull();
    expect(categorieUniqueSelectionnee(arbre, ["photographe", "videaste"])).toBeNull();
  });

  it("ne prend pas le paramètre categorie pour un filtre", () => {
    const f = lireFiltresCategorie(
      new URLSearchParams("categorie=musicien-dj&lieu=bretagne&budget=1000-2000&style=Jazz&style=Oui%2C+tout"),
    );
    expect(f).toEqual({
      budget: "1000-2000",
      noteMin: null,
      avecAvis: false,
      champs: { style: ["Jazz", "Oui, tout"] },
    });
    expect(nbFiltresCategorie(f)).toBe(2);
  });
});
