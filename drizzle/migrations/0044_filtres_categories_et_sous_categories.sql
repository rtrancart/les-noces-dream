CREATE OR REPLACE FUNCTION public.compter_options_filtres(
  p_categorie_mere uuid, p_categorie_fille uuid DEFAULT NULL,
  p_zones text[] DEFAULT NULL, p_ville_lat double precision DEFAULT NULL,
  p_ville_lng double precision DEFAULT NULL, p_rayon_km integer DEFAULT NULL,
  p_zone_region text DEFAULT NULL, p_budget_min integer DEFAULT NULL,
  p_budget_max integer DEFAULT NULL, p_note_min real DEFAULT NULL,
  p_avec_avis boolean DEFAULT false, p_champs jsonb DEFAULT '{}'::jsonb
)
RETURNS TABLE(champ text, option text, label text, type_champ text, filtre_rapide boolean,
  ordre_affichage integer, nb integer, nb_champ integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = 'public' AS $$
WITH champs_sources AS (
  SELECT cc.* FROM public.champs_categories cc
  WHERE cc.visible_public
    AND cc.type_champ IN ('booleen'::type_champ, 'liste'::type_champ, 'multi_choix'::type_champ)
    AND (cc.categorie_id = p_categorie_mere
      OR (p_categorie_fille IS NOT NULL AND cc.categorie_id = p_categorie_fille
        AND EXISTS (SELECT 1 FROM public.categories c WHERE c.id = p_categorie_fille AND c.parent_id = p_categorie_mere))
      OR (p_categorie_fille IS NULL AND EXISTS (
        SELECT 1 FROM public.categories c WHERE c.id = cc.categorie_id AND c.parent_id = p_categorie_mere AND c.est_active)))
),
champs_visibles AS (
  SELECT DISTINCT ON (cs.cle) cs.cle, cs.label, cs.type_champ::text AS type_champ,
    bool_or(cs.filtre_rapide) OVER (PARTITION BY cs.cle) AS filtre_rapide,
    min(cs.ordre_affichage) OVER (PARTITION BY cs.cle) AS ordre_affichage
  FROM champs_sources cs
  ORDER BY cs.cle, (cs.categorie_id = p_categorie_fille) DESC NULLS LAST,
    (cs.categorie_id = p_categorie_mere) DESC, cs.ordre_affichage, cs.id
),
options AS (
  SELECT DISTINCT cv.cle, cv.label, cv.type_champ, cv.filtre_rapide, cv.ordre_affichage, o.option
  FROM champs_visibles cv JOIN champs_sources cs ON cs.cle = cv.cle
  CROSS JOIN LATERAL (
    SELECT x.option FROM unnest(cs.options_liste) AS x(option)
    UNION ALL SELECT 'true'::text WHERE cv.type_champ = 'booleen'
  ) o
),
base AS (
  SELECT * FROM public.prestataires_zone_budget(p_categorie_mere, p_categorie_fille,
    p_zones, p_ville_lat, p_ville_lng, p_rayon_km, p_zone_region,
    p_budget_min, p_budget_max, p_note_min, p_avec_avis)
),
base_visibilite AS (
  SELECT * FROM public.prestataires_zone_budget(p_categorie_mere, p_categorie_fille,
    p_zones, p_ville_lat, p_ville_lng, p_rayon_km, p_zone_region,
    NULL, NULL, NULL, false, true, true)
),
visibilite AS (
  SELECT cv.cle, count(b.id) FILTER (WHERE b.champs_specifiques ? cv.cle)::integer AS nb_champ
  FROM champs_visibles cv LEFT JOIN base_visibilite b ON true GROUP BY cv.cle
),
comptes AS (
  SELECT o.cle AS champ, o.option, o.label, o.type_champ, o.filtre_rapide, o.ordre_affichage,
    count(b.id) FILTER (WHERE
      (o.type_champ = 'booleen' AND coalesce(b.champs_specifiques -> o.cle, 'false'::jsonb) = 'true'::jsonb)
      OR (o.type_champ <> 'booleen' AND (b.champs_specifiques -> o.cle ? o.option OR b.champs_specifiques ->> o.cle = o.option))
    )::integer AS nb
  FROM options o LEFT JOIN base b ON NOT EXISTS (
    SELECT 1 FROM jsonb_each(coalesce(p_champs, '{}'::jsonb)) AS e(cle, val)
    WHERE e.cle <> o.cle AND NOT (
      (jsonb_typeof(e.val) = 'boolean' AND coalesce(b.champs_specifiques -> e.cle, 'false'::jsonb) = e.val)
      OR (jsonb_typeof(e.val) = 'array' AND EXISTS (
        SELECT 1 FROM jsonb_array_elements_text(e.val) AS opt(txt)
        WHERE b.champs_specifiques -> e.cle ? opt.txt OR b.champs_specifiques ->> e.cle = opt.txt))
    )
  ) GROUP BY o.cle, o.option, o.label, o.type_champ, o.filtre_rapide, o.ordre_affichage
)
SELECT c.champ, c.option, c.label, c.type_champ, c.filtre_rapide, c.ordre_affichage, c.nb, v.nb_champ
FROM comptes c JOIN visibilite v ON v.cle = c.champ
UNION ALL SELECT '__budget', '', 'Budget', 'meta', false, -2,
  (SELECT count(*)::integer FROM base_visibilite b WHERE b.prix_depart IS NOT NULL),
  (SELECT count(*)::integer FROM base_visibilite b WHERE b.prix_depart IS NOT NULL)
UNION ALL SELECT '__note', '', 'Note des mariés', 'meta', false, -1,
  (SELECT count(*)::integer FROM base_visibilite b WHERE coalesce(b.note_moyenne, 0) > 0),
  (SELECT count(*)::integer FROM base_visibilite b WHERE coalesce(b.note_moyenne, 0) > 0);
$$;