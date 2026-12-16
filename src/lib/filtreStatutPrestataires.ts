/** Unknown or absent URL statuses must never become database filters. */
export function lireFiltreStatut(params: URLSearchParams, statutsConnus: readonly string[]): string {
  const statut = params.get("statut");
  return statut && statutsConnus.includes(statut) ? statut : "tous";
}

export function paramsFiltreStatut(previous: URLSearchParams, statut: string): URLSearchParams {
  const next = new URLSearchParams(previous);
  if (statut === "tous") next.delete("statut");
  else next.set("statut", statut);
  return next;
}