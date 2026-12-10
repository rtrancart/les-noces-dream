import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import { controlerDimensionsPhoto, controlerFichierPhoto } from "./photoPrestataire";

const MO = 1024 * 1024;

describe("règles d'envoi des photos prestataire", () => {
  it("accepte uniquement JPEG, PNG et WebP", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) {
      expect(controlerFichierPhoto({ type, size: MO })).toEqual([]);
    }
    for (const type of ["image/gif", "image/avif", "image/heic", "image/svg+xml", "application/pdf"]) {
      expect(controlerFichierPhoto({ type, size: MO })).toHaveLength(1);
    }
  });

  it("refuse au-delà de 5 Mo", () => {
    expect(controlerFichierPhoto({ type: "image/jpeg", size: 5 * MO })).toEqual([]);
    expect(controlerFichierPhoto({ type: "image/jpeg", size: 5 * MO + 1 })).toEqual(["dépasse 5 Mo"]);
  });

  it("exige au moins 800 × 600", () => {
    expect(controlerDimensionsPhoto({ largeur: 800, hauteur: 600 })).toEqual([]);
    expect(controlerDimensionsPhoto({ largeur: 799, hauteur: 600 })).toHaveLength(1);
    expect(controlerDimensionsPhoto({ largeur: 800, hauteur: 599 })).toHaveLength(1);
    expect(controlerDimensionsPhoto({ largeur: 640, hauteur: 480 })).toHaveLength(2);
  });
});
