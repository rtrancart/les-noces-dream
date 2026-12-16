export type RoleInscription = 'client' | 'prestataire'

export const cguPrestataireManquantes = (role: RoleInscription, cguAcceptees: boolean) =>
  role === 'prestataire' && !cguAcceptees
