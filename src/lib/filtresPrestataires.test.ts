import { describe, expect, it } from "vitest";
import {
  BUDGETS,
  FILTRES_INITIAUX,
  budgetVisible,
  champVisible,
  ecrireFiltres,
  elargirRayon,
  lireFiltres,
  nbFiltresActifs,
  noteVisible,
  retirerDernierFiltre,
  trisDisponibles,
  versParametresRpc,
  type EtatFiltres,
} from "./filtresPrestataires";

function etat(partial: Partial<EtatFiltres>): EtatFiltres {
  return { ...FILTRES_INITIAUX, ...partial };
}

describe("URL ↔ état", () => {
  it("conserve un aller-retour complet avec plusieurs champs de catégorie", () => {
    const depart = etat({
      tri: "prix_asc",
      budget: "1000-2000",
      noteMin: 4.5,
      avecAvis: true,
      ville: { lat: 45.76, lng: 4.83, radius: 50, label: "Lyon" },
      champs: {
        style: ["Reportage / photojournalisme", "Éditorial / créatif"],
        photos_videos_par_drone: true,
      },
    });
    const relu = lireFiltres(ecrireFiltres(depart));
    expect(relu).toEqual(depart);
  });

  it("conserve une option qui contient une virgule", () => {
    const depart = etat({ champs: { materiel: ["Oui, tout inclus", "Oui, en option"] } });
    expect(lireFiltres(ecrireFiltres(depart)).champs).toEqual(depart.champs);
  });

  it("n'écrit pas les paramètres laissés à leur valeur par défaut", () => {
    expect(ecrireFiltres(FILTRES_INITIAUX).toString()).toBe("");
  });

  it("ignore un tri inconnu", () => {
    expect(lireFiltres(new URLSearchParams("tri=nimportequoi")).tri).toBe("pertinence");
  });

  it("conserve le rayon de la route quand il est déjà présent", () => {
    const params = ecrireFiltres(FILTRES_INITIAUX, new URLSearchParams("rayon=50"));
    expect(params.get("rayon")).toBe("50");
  });

  it("une ville prime sur les zones dans l'URL", () => {
    const params = ecrireFiltres(
      etat({ zones: ["75"], ville: { lat: 1, lng: 2, radius: 25, label: "Lyon" } }),
    );
    expect(params.get("lieu")).toBeNull();
    expect(params.get("ville")).toContain("Lyon");
  });
});

describe("logique ET entre champs, OU dans un champ", () => {
  it("envoie les options d'un même champ dans un seul tableau", () => {
    const rpc = versParametresRpc(etat({ champs: { style: ["A", "B"], drone: true } }));
    expect(rpc.p_champs).toEqual({ style: ["A", "B"], drone: true });
  });

  it("deux champs distincts restent deux clés séparées", () => {
    const rpc = versParametresRpc(etat({ champs: { style: ["A"], metier: ["B"] } }));
    expect(Object.keys(rpc.p_champs)).toEqual(["style", "metier"]);
  });
});

describe("seuil de visibilité à 5 fiches", () => {
  it("masque un filtre catégorie en dessous du seuil", () => {
    expect(champVisible(4)).toBe(false);
    expect(champVisible(5)).toBe(true);
  });

  it("applique le même seuil au budget et à la note", () => {
    expect(budgetVisible(13)).toBe(true);
    expect(budgetVisible(3)).toBe(false);
    expect(noteVisible(0)).toBe(false);
    expect(noteVisible(5)).toBe(true);
  });

  it("masque les tris Mieux notés et Prix croissant tant que la donnée manque", () => {
    expect(trisDisponibles(3, 0, false)).toEqual(["pertinence"]);
    expect(trisDisponibles(13, 0, false)).toEqual(["pertinence", "prix_asc"]);
    expect(trisDisponibles(13, 8, false)).toEqual(["pertinence", "note", "prix_asc"]);
  });

  it("propose Plus proches dès qu'un lieu est choisi", () => {
    expect(trisDisponibles(0, 0, true)).toEqual(["pertinence", "distance"]);
  });
});

describe("budget", () => {
  it("n'envoie aucune borne quand aucun budget n'est choisi", () => {
    const rpc = versParametresRpc(FILTRES_INITIAUX);
    expect(rpc.p_budget_min).toBeNull();
    expect(rpc.p_budget_max).toBeNull();
  });

  it("traduit la fourchette choisie en bornes", () => {
    const rpc = versParametresRpc(etat({ budget: "1000-2000" }));
    expect(rpc.p_budget_min).toBe(1000);
    expect(rpc.p_budget_max).toBe(2000);
  });

  it("laisse la borne haute ouverte sur la dernière fourchette", () => {
    const derniere = BUDGETS[BUDGETS.length - 1];
    expect(versParametresRpc(etat({ budget: derniere.id })).p_budget_max).toBeNull();
  });
});

describe("état vide", () => {
  it("retire le dernier filtre posé quand il est connu", () => {
    const courant = etat({ budget: "1000-2000", champs: { style: ["A"] } });
    expect(retirerDernierFiltre(courant, "budget").budget).toBeNull();
    expect(retirerDernierFiltre(courant, "budget").champs).toEqual({ style: ["A"] });
  });

  it("retire un filtre même sans historique, pour ne jamais rester bloqué", () => {
    const courant = etat({ champs: { style: ["A"], drone: true } });
    expect(Object.keys(retirerDernierFiltre(courant).champs)).toHaveLength(1);
  });

  it("élargit le rayon par paliers", () => {
    const ville = { lat: 1, lng: 2, radius: 25, label: "Lyon" };
    expect(elargirRayon(etat({ ville })).ville?.radius).toBe(50);
    expect(elargirRayon(etat({ ville: { ...ville, radius: 50 } })).ville?.radius).toBe(100);
  });
});

describe("compteur de filtres actifs", () => {
  it("compte chaque champ une fois, quelle que soit le nombre d'options", () => {
    const courant = etat({ champs: { style: ["A", "B"] }, budget: "1000-2000" });
    expect(nbFiltresActifs(courant)).toBe(2);
  });

  it("vaut zéro sans filtre", () => {
    expect(nbFiltresActifs(FILTRES_INITIAUX)).toBe(0);
  });
});
