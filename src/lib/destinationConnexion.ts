/**
 * Page d'arrivée après connexion quand aucune adresse `next` n'est demandée.
 * - Une page demandée avant la connexion est toujours respectée.
 * - Un prestataire (qui n'est pas aussi administrateur) arrive dans son espace pro.
 * - Clients et administrateurs : accueil, comme avant.
 */
export function destinationApresConnexion(opts: {
  pageDemandee?: string | null;
  roles: readonly string[];
}): string {
  if (opts.pageDemandee) return opts.pageDemandee;
  const estAdmin = opts.roles.includes("admin") || opts.roles.includes("super_admin");
  if (opts.roles.includes("prestataire") && !estAdmin) return "/espace-pro";
  return "/";
}
