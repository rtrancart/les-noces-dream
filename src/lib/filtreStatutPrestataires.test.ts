import { describe, expect, it } from "vitest";
import { lireFiltreStatut, paramsFiltreStatut } from "./filtreStatutPrestataires";
import { lienFichesAValider } from "../../supabase/functions/notify-nouvelle-soumission/lien";

const statuts = ["en_attente", "actif", "archive"];

describe("Filtre des fiches à valider", () => {
  it("ouvre le lien de notification sur les seules fiches en attente", () => {
    const url = new URL(lienFichesAValider("https://lesnoces.net"));
    expect(url.pathname).toBe("/admin/prestataires");
    expect(lireFiltreStatut(url.searchParams, statuts)).toBe("en_attente");
  });
  it("ouvre tous les statuts sans paramètre", () => {
    expect(lireFiltreStatut(new URLSearchParams(), statuts)).toBe("tous");
  });
  it("ignore un statut inconnu", () => {
    expect(lireFiltreStatut(new URLSearchParams("statut=inconnu"), statuts)).toBe("tous");
  });
  it("permet de changer le filtre sans supprimer les autres paramètres", () => {
    const previous = new URLSearchParams("focus=123&statut=en_attente");
    const next = paramsFiltreStatut(previous, "actif");
    expect(lireFiltreStatut(next, statuts)).toBe("actif");
    expect(next.get("focus")).toBe("123");
    expect(previous.get("statut")).toBe("en_attente");
  });
  it("retire le filtre pour Tous", () => {
    const next = paramsFiltreStatut(new URLSearchParams("statut=en_attente&focus=123"), "tous");
    expect(next.has("statut")).toBe(false);
    expect(lireFiltreStatut(next, statuts)).toBe("tous");
    expect(next.get("focus")).toBe("123");
  });
});