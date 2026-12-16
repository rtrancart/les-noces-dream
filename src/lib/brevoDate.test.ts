import { describe, expect, it } from "vitest";
import { dateBrevoParis } from "../../supabase/functions/_shared/brevo-date";

describe("Date de l’offre de lancement pour Brevo", () => {
  it("conserve le 31 décembre en heure de Paris", () => {
    expect(dateBrevoParis("2026-12-31T22:59:59Z")).toBe("2026-12-31");
  });
  it("utilise le jour parisien quand il diffère du jour UTC", () => {
    expect(dateBrevoParis("2027-02-10T23:30:00Z")).toBe("2027-02-11");
  });
  it("laisse la date vide pour un prestataire non migré", () => {
    expect(dateBrevoParis(null)).toBe("");
  });
});