import { describe, it, expect } from "vitest";
import { messageCharteASigner } from "./charteBandeau";

const maintenant = new Date("2026-12-16T10:00:00Z");

describe("messageCharteASigner", () => {
  it("affiche la date limite (jour de Paris) quand une dispense est en cours", () => {
    // 31/03/2027 23:59:59 à Paris = 21:59:59 UTC
    const m = messageCharteASigner("2027-03-31T21:59:59+00:00", maintenant);
    expect(m.texte).toBe("Signez la charte avant le 31/03/2027 pour que votre fiche reste en ligne.");
  });

  it("annonce que la fiche ne sera pas publiée sans dispense", () => {
    const m = messageCharteASigner(null, maintenant);
    expect(m.texte).toBe("Elle ne sera pas publiée tant que la Charte Qualité n'est pas signée.");
  });

  it("ne promet pas une date déjà passée", () => {
    const m = messageCharteASigner("2026-12-09T22:59:59+00:00", maintenant);
    expect(m.texte).not.toContain("avant le");
  });
});
