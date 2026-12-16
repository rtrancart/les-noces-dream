import { describe, it, expect } from "vitest";
import { destinationApresConnexion } from "./destinationConnexion";

describe("destinationApresConnexion", () => {
  it("envoie un prestataire sans page demandée vers son espace pro", () => {
    expect(destinationApresConnexion({ roles: ["prestataire"] })).toBe("/espace-pro");
  });
  it("respecte la page demandée, même pour un prestataire", () => {
    expect(destinationApresConnexion({ pageDemandee: "/favoris", roles: ["prestataire"] })).toBe("/favoris");
  });
  it("ne change rien pour un client", () => {
    expect(destinationApresConnexion({ roles: ["client"] })).toBe("/");
  });
  it("ne change rien pour un administrateur, même s'il est aussi prestataire", () => {
    expect(destinationApresConnexion({ roles: ["admin"] })).toBe("/");
    expect(destinationApresConnexion({ roles: ["prestataire", "super_admin"] })).toBe("/");
  });
});
