// Règles d'envoi des photos prestataire (espace pro ET back-office) et
// enregistrement de leurs dimensions natives dans prestataires_photos_dimensions.
import { supabase } from "@/integrations/supabase/client";

export const PHOTO_TYPES_ACCEPTES = ["image/jpeg", "image/png", "image/webp"];
export const PHOTO_ACCEPT_ATTR = PHOTO_TYPES_ACCEPTES.join(",");
export const PHOTO_POIDS_MAX = 5 * 1024 * 1024; // 5 Mo
export const PHOTO_LARGEUR_MIN = 800;
export const PHOTO_HAUTEUR_MIN = 600;

export interface DimensionsPhoto {
  largeur: number;
  hauteur: number;
}

export interface ValidationPhoto {
  valid: boolean;
  errors: string[];
  largeur: number | null;
  hauteur: number | null;
}

/** Erreurs de format et de poids (contrôlables sans lire l'image). */
export function controlerFichierPhoto(fichier: { type: string; size: number }): string[] {
  const errors: string[] = [];
  if (!PHOTO_TYPES_ACCEPTES.includes(fichier.type)) {
    errors.push("format non accepté (JPG, PNG, WebP uniquement)");
  }
  if (fichier.size > PHOTO_POIDS_MAX) {
    errors.push("dépasse 5 Mo");
  }
  return errors;
}

/** Erreurs de dimensions minimales. */
export function controlerDimensionsPhoto({ largeur, hauteur }: DimensionsPhoto): string[] {
  const errors: string[] = [];
  if (largeur < PHOTO_LARGEUR_MIN) {
    errors.push(`largeur insuffisante (${largeur}px, minimum ${PHOTO_LARGEUR_MIN}px)`);
  }
  if (hauteur < PHOTO_HAUTEUR_MIN) {
    errors.push(`hauteur insuffisante (${hauteur}px, minimum ${PHOTO_HAUTEUR_MIN}px)`);
  }
  return errors;
}

/** Lit naturalWidth / naturalHeight dans le navigateur, avant tout envoi. */
export function lireDimensionsImage(file: Blob): Promise<DimensionsPhoto | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const largeur = img.naturalWidth;
      const hauteur = img.naturalHeight;
      resolve(largeur > 0 && hauteur > 0 ? { largeur, hauteur } : null);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

/** Contrôle complet d'un fichier : format, poids, puis dimensions. */
export async function validerPhoto(file: File): Promise<ValidationPhoto> {
  const errors = controlerFichierPhoto(file);
  if (errors.length > 0) return { valid: false, errors, largeur: null, hauteur: null };

  const dimensions = await lireDimensionsImage(file);
  if (!dimensions) {
    return { valid: false, errors: ["impossible de lire l'image"], largeur: null, hauteur: null };
  }
  const dimensionErrors = controlerDimensionsPhoto(dimensions);
  return { valid: dimensionErrors.length === 0, errors: dimensionErrors, ...dimensions };
}

/**
 * Enregistre les dimensions des photos qui viennent d'être envoyées.
 * Retourne false si l'écriture a échoué (la photo reste publiée : le rattrapage
 * pourra la mesurer plus tard).
 */
export async function enregistrerDimensionsPhotos(
  prestataireId: string,
  photos: { url: string; largeur: number | null; hauteur: number | null }[],
): Promise<boolean> {
  const lignes = photos
    .filter((p) => p.largeur && p.hauteur)
    .map((p) => ({
      prestataire_id: prestataireId,
      url: p.url,
      largeur: p.largeur,
      hauteur: p.hauteur,
      erreur: null,
      mesure_le: new Date().toISOString(),
    }));
  if (lignes.length === 0) return true;

  const { data, error } = await supabase
    .from("prestataires_photos_dimensions")
    .upsert(lignes, { onConflict: "prestataire_id,url" })
    .select("url");
  if (error || !data || data.length !== lignes.length) {
    console.error("Dimensions des photos non enregistrées", error);
    return false;
  }
  return true;
}

/** Retire les dimensions d'une photo supprimée de la fiche. */
export async function supprimerDimensionsPhoto(prestataireId: string, url: string): Promise<void> {
  const { error } = await supabase
    .from("prestataires_photos_dimensions")
    .delete()
    .eq("prestataire_id", prestataireId)
    .eq("url", url);
  if (error) console.error("Dimensions de la photo non supprimées", error);
}
