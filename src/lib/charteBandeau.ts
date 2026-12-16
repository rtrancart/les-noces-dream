/**
 * Texte du bandeau « Charte à signer » de l'espace pro.
 * - Dispense en cours (charte_exemptee_jusqua à venir) : la fiche reste en ligne
 *   jusqu'à cette date, on affiche la date limite (jour de Paris).
 * - Sinon : la fiche n'est pas publiée tant que la Charte n'est pas signée.
 */
export function messageCharteASigner(
  charteExempteeJusqua: string | null | undefined,
  maintenant: Date = new Date(),
): { titre: string; texte: string } {
  const limite = charteExempteeJusqua ? new Date(charteExempteeJusqua) : null;
  if (limite && !Number.isNaN(limite.getTime()) && limite.getTime() > maintenant.getTime()) {
    const date = new Intl.DateTimeFormat("fr-FR", {
      timeZone: "Europe/Paris",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(limite);
    return {
      titre: "Charte Qualité à signer",
      texte: `Signez la charte avant le ${date} pour que votre fiche reste en ligne.`,
    };
  }
  return {
    titre: "Votre fiche n'est pas encore publiée.",
    texte: "Elle ne sera pas publiée tant que la Charte Qualité n'est pas signée.",
  };
}
