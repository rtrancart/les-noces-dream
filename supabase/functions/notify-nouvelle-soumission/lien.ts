export function lienFichesAValider(siteUrl: string): string {
  return `${siteUrl}/admin/prestataires?statut=en_attente`;
}