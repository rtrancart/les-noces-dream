# Pages de résultats prestataires

- Filtrage, tri et comptage uniquement via les RPC `filtrer_prestataires` / `compter_options_filtres` (helper `prestataires_zone_budget`), jamais en filtrant toute la catégorie côté client — la pagination par lots de 24 et les compteurs d'options doivent rester exacts quand le catalogue grossit.
- Visibilité des filtres : seuil unique `SEUIL_FILTRE_VISIBLE = 5` (src/lib/filtresPrestataires.ts) pour les champs catégorie, le Budget, la Note et les tris « Mieux notés » / « Prix croissant » ; il est calculé en base sur la catégorie + le lieu SEULS, jamais sur les filtres en cours — poser un filtre ne doit pas faire disparaître les autres.
- URL des filtres : un champ de catégorie = un paramètre RÉPÉTÉ (`?style=A&style=B`), jamais une liste jointe par virgule — les options contiennent des virgules (« Oui, tout inclus ») et seraient coupées en deux.
- `compter_options_filtres` n'accepte pas de paramètre de tri : ne jamais lui passer `p_tri`, PostgREST rejette les paramètres inconnus et le panneau se retrouve sans compteurs.
- Carte : `leaflet.markercluster` v2 s'importe par export nommé (`new MarkerClusterGroup()`), sans `L.markerClusterGroup`, et toutes les animations (carte et regroupement) sont désactivées — la vue carte se ferme à tout moment et une animation en cours lirait des repères détruits.
- `/recherche` est conservée avec les mêmes cards et la même carte ; ne jamais ajouter de redirection vers elle dans vercel.json.
