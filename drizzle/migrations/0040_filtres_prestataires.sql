ALTER TABLE public.champs_categories
  ADD COLUMN filtre_rapide boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.champs_categories.filtre_rapide IS
  'Affiche le champ en chip rapide au-dessus des résultats, en plus du panneau de filtres.';

CREATE OR REPLACE VIEW public.prestataires_public AS
SELECT p.id,
    p.nom_commercial,
    p.slug,
    p.description,
    p.description_courte,
    p.prix_depart,
    p.prix_max,
    p.categorie_mere_id,
    p.categorie_fille_id,
    p.adresse,
    p.ville,
    p.code_postal,
    p.region,
    p.latitude,
    p.longitude,
    p.site_web,
    ((p.telephone IS NOT NULL) AND (btrim(p.telephone) <> ''::text)) AS a_telephone,
    p.urls_galerie,
    p.photo_principale_url,
    p.video_url,
    p.tags,
    p.champs_specifiques,
    p.statut,
    p.date_premiere_publication,
    p.est_premium,
    p.est_verifie,
    p.note_qualite_prestation,
    p.note_professionnalisme,
    p.note_rapport_qualite_prix,
    p.note_flexibilite,
    p.note_moyenne,
    p.nombre_avis,
    p.metadonnees_seo,
    p.created_at,
    p.updated_at,
    p.zones_intervention,
    p.url_tiktok,
    p.url_instagram,
    p.url_facebook,
    p.url_pinterest,
    score_classement_bruite(p.id, p.score_classement) AS score_tri,
    COALESCE(v.videos_json, '[]'::jsonb) AS videos_json,
    p.taux_reponse,
    p.taux_reponse_nb_demandes_90j
   FROM (prestataires p
     LEFT JOIN LATERAL ( SELECT jsonb_agg(jsonb_build_object('id', pv.id, 'url_video', pv.url_video, 'url_thumbnail', pv.url_thumbnail, 'duree_seconds', pv.duree_seconds, 'ordre_affichage', pv.ordre_affichage) ORDER BY pv.ordre_affichage, pv.created_at) AS videos_json
           FROM prestataires_videos pv
          WHERE (pv.prestataire_id = p.id)) v ON (true))
  WHERE (p.statut = 'actif'::statut_prestataire);

CREATE INDEX IF NOT EXISTS idx_prestataires_actifs_categorie_score
  ON public.prestataires (categorie_mere_id, score_classement DESC)
  WHERE statut = 'actif';

CREATE OR REPLACE FUNCTION public.prestataires_zone_budget(
  p_categorie_mere uuid,
  p_categorie_fille uuid DEFAULT NULL,
  p_zones text[] DEFAULT NULL,
  p_ville_lat double precision DEFAULT NULL,
  p_ville_lng double precision DEFAULT NULL,
  p_rayon_km integer DEFAULT NULL,
  p_zone_region text DEFAULT NULL,
  p_budget_min integer DEFAULT NULL,
  p_budget_max integer DEFAULT NULL,
  p_note_min real DEFAULT NULL,
  p_avec_avis boolean DEFAULT false,
  p_ignorer_budget boolean DEFAULT false,
  p_ignorer_note boolean DEFAULT false
)
RETURNS TABLE(
  id uuid, nom_commercial text, slug text, description_courte text, ville text,
  code_postal text, region text, photo_principale_url text, urls_galerie text[],
  note_moyenne real, nombre_avis integer, prix_depart integer, est_premium boolean,
  est_verifie boolean, latitude double precision, longitude double precision,
  champs_specifiques jsonb, tags text[], zones_intervention text[], score_tri numeric,
  taux_reponse numeric, taux_reponse_nb_demandes_90j integer, distance_km double precision
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = 'public' AS $$
WITH z AS (
  SELECT
    coalesce((SELECT array_agg(DISTINCT x.zone_value) FROM (
        SELECT unnest(p_zones) AS zone_value
        UNION
        SELECT zr.zone_value FROM public.zones_reference zr
         WHERE zr.type = 'departement' AND zr.parent_region_zone_value = ANY(p_zones)
      ) x), '{}'::text[]) AS zones_etendues,
    (SELECT array_agg(DISTINCT zr2.label) FROM public.zones_reference zr2
      WHERE zr2.type = 'region' AND (
        zr2.zone_value = ANY(p_zones)
        OR zr2.zone_value IN (SELECT zr3.parent_region_zone_value FROM public.zones_reference zr3
                              WHERE zr3.zone_value = ANY(p_zones)
                                AND zr3.parent_region_zone_value IS NOT NULL)
      )) AS region_labels
),
base AS (
  SELECT v.id, v.nom_commercial, v.slug, v.description_courte, v.ville, v.code_postal,
         v.region, v.photo_principale_url, v.urls_galerie, v.note_moyenne, v.nombre_avis,
         v.prix_depart, v.est_premium, v.est_verifie, v.latitude, v.longitude,
         v.champs_specifiques, v.tags, v.zones_intervention, v.score_tri,
         pr.taux_reponse, pr.taux_reponse_nb_demandes_90j,
         CASE WHEN p_ville_lat IS NOT NULL AND v.latitude IS NOT NULL AND v.longitude IS NOT NULL
           THEN 6371 * 2 * asin(sqrt(least(1.0,
               power(sin(radians(v.latitude - p_ville_lat) / 2), 2)
               + cos(radians(p_ville_lat)) * cos(radians(v.latitude))
                 * power(sin(radians(v.longitude - p_ville_lng) / 2), 2))))
         END AS distance_km,
         z.zones_etendues, z.region_labels
    FROM public.prestataires_public v
    JOIN public.prestataires pr ON pr.id = v.id
    CROSS JOIN z
   WHERE v.statut = 'actif'::statut_prestataire
     AND ((p_categorie_fille IS NOT NULL AND v.categorie_fille_id = p_categorie_fille)
       OR (p_categorie_fille IS NULL AND v.categorie_mere_id = p_categorie_mere))
)
SELECT b.id, b.nom_commercial, b.slug, b.description_courte, b.ville, b.code_postal,
       b.region, b.photo_principale_url, b.urls_galerie, b.note_moyenne, b.nombre_avis,
       b.prix_depart, b.est_premium, b.est_verifie, b.latitude, b.longitude,
       b.champs_specifiques, b.tags, b.zones_intervention, b.score_tri,
       b.taux_reponse, b.taux_reponse_nb_demandes_90j, b.distance_km
  FROM base b
 WHERE (p_zones IS NULL OR cardinality(p_zones) = 0
        OR 'france_entiere' = ANY(p_zones)
        OR b.zones_intervention && b.zones_etendues
        OR (b.region_labels IS NOT NULL AND b.region = ANY(b.region_labels)))
   AND (p_ville_lat IS NULL OR p_ville_lng IS NULL
        OR (b.distance_km IS NOT NULL AND b.distance_km <= coalesce(p_rayon_km, 50))
        OR b.zones_intervention && ARRAY['france_entiere']::text[]
        OR (p_zone_region IS NOT NULL AND b.zones_intervention && ARRAY[p_zone_region]::text[]))
   AND (p_ignorer_budget OR (p_budget_min IS NULL AND p_budget_max IS NULL)
        OR (b.prix_depart IS NOT NULL
            AND (p_budget_min IS NULL OR b.prix_depart >= p_budget_min)
            AND (p_budget_max IS NULL OR b.prix_depart < p_budget_max)))
   AND (p_ignorer_note OR (p_note_min IS NULL AND NOT p_avec_avis)
        OR ((p_note_min IS NULL OR coalesce(b.note_moyenne, 0) >= p_note_min)
            AND (NOT p_avec_avis OR coalesce(b.nombre_avis, 0) > 0)));
$$;

CREATE OR REPLACE FUNCTION public.filtrer_prestataires(
  p_categorie_mere uuid,
  p_categorie_fille uuid DEFAULT NULL,
  p_zones text[] DEFAULT NULL,
  p_ville_lat double precision DEFAULT NULL,
  p_ville_lng double precision DEFAULT NULL,
  p_rayon_km integer DEFAULT NULL,
  p_zone_region text DEFAULT NULL,
  p_budget_min integer DEFAULT NULL,
  p_budget_max integer DEFAULT NULL,
  p_note_min real DEFAULT NULL,
  p_avec_avis boolean DEFAULT false,
  p_champs jsonb DEFAULT '{}'::jsonb,
  p_tri text DEFAULT 'pertinence',
  p_limite integer DEFAULT 24,
  p_decalage integer DEFAULT 0
)
RETURNS TABLE(
  id uuid, nom_commercial text, slug text, description_courte text, ville text,
  code_postal text, region text, photo_principale_url text, urls_galerie text[],
  note_moyenne real, nombre_avis integer, prix_depart integer, est_premium boolean,
  est_verifie boolean, latitude double precision, longitude double precision,
  champs_specifiques jsonb, tags text[], zones_intervention text[], score_tri numeric,
  taux_reponse numeric, taux_reponse_nb_demandes_90j integer, distance_km double precision,
  nb_total integer
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = 'public' AS $$
SELECT f.id, f.nom_commercial, f.slug, f.description_courte, f.ville, f.code_postal,
       f.region, f.photo_principale_url, f.urls_galerie, f.note_moyenne, f.nombre_avis,
       f.prix_depart, f.est_premium, f.est_verifie, f.latitude, f.longitude,
       f.champs_specifiques, f.tags, f.zones_intervention, f.score_tri,
       f.taux_reponse, f.taux_reponse_nb_demandes_90j, f.distance_km,
       (count(*) OVER ())::integer AS nb_total
  FROM public.prestataires_zone_budget(
    p_categorie_mere, p_categorie_fille, p_zones, p_ville_lat, p_ville_lng,
    p_rayon_km, p_zone_region, p_budget_min, p_budget_max, p_note_min, p_avec_avis
  ) f
 WHERE NOT EXISTS (
   SELECT 1 FROM jsonb_each(coalesce(p_champs, '{}'::jsonb)) AS e(cle, val)
   WHERE NOT (
     (jsonb_typeof(e.val) = 'boolean'
        AND coalesce(f.champs_specifiques -> e.cle, 'false'::jsonb) = e.val)
     OR (jsonb_typeof(e.val) = 'array' AND EXISTS (
        SELECT 1 FROM jsonb_array_elements_text(e.val) AS opt(txt)
        WHERE f.champs_specifiques -> e.cle ? opt.txt
           OR f.champs_specifiques ->> e.cle = opt.txt))
   )
 )
 ORDER BY
   CASE WHEN p_tri = 'note' THEN f.note_moyenne END DESC NULLS LAST,
   CASE WHEN p_tri = 'note' THEN f.nombre_avis END DESC NULLS LAST,
   CASE WHEN p_tri = 'prix_asc' THEN f.prix_depart END ASC NULLS LAST,
   CASE WHEN p_tri = 'distance' THEN f.distance_km END ASC NULLS LAST,
   f.score_tri DESC NULLS LAST,
   f.est_premium DESC,
   f.id
 LIMIT least(greatest(coalesce(p_limite, 24), 1), 100)
 OFFSET greatest(coalesce(p_decalage, 0), 0);
$$;

CREATE OR REPLACE FUNCTION public.compter_options_filtres(
  p_categorie_mere uuid,
  p_categorie_fille uuid DEFAULT NULL,
  p_zones text[] DEFAULT NULL,
  p_ville_lat double precision DEFAULT NULL,
  p_ville_lng double precision DEFAULT NULL,
  p_rayon_km integer DEFAULT NULL,
  p_zone_region text DEFAULT NULL,
  p_budget_min integer DEFAULT NULL,
  p_budget_max integer DEFAULT NULL,
  p_note_min real DEFAULT NULL,
  p_avec_avis boolean DEFAULT false,
  p_champs jsonb DEFAULT '{}'::jsonb
)
RETURNS TABLE(
  champ text, option text, label text, type_champ text, filtre_rapide boolean,
  ordre_affichage integer, nb integer, nb_champ integer
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = 'public' AS $$
WITH champs_visibles AS (
  SELECT cc.cle, cc.label, cc.type_champ::text AS type_champ, cc.options_liste,
         cc.filtre_rapide, cc.ordre_affichage
    FROM public.champs_categories cc
   WHERE cc.categorie_id = p_categorie_mere
     AND cc.visible_public
     AND cc.type_champ IN ('booleen'::type_champ, 'liste'::type_champ, 'multi_choix'::type_champ)
),
options AS (
  SELECT cv.cle, cv.label, cv.type_champ, cv.filtre_rapide, cv.ordre_affichage, o.option
    FROM champs_visibles cv
    CROSS JOIN LATERAL (
      SELECT x.option FROM unnest(cv.options_liste) AS x(option)
      UNION ALL SELECT 'true'::text WHERE cv.type_champ = 'booleen'
    ) o
),
base AS (
  SELECT * FROM public.prestataires_zone_budget(
    p_categorie_mere, p_categorie_fille, p_zones, p_ville_lat, p_ville_lng,
    p_rayon_km, p_zone_region, p_budget_min, p_budget_max, p_note_min, p_avec_avis
  )
),
comptes AS (
  SELECT o.cle AS champ, o.option, o.label, o.type_champ, o.filtre_rapide, o.ordre_affichage,
         count(b.id) FILTER (WHERE
           (o.type_champ = 'booleen' AND coalesce(b.champs_specifiques -> o.cle, 'false'::jsonb) = 'true'::jsonb)
           OR (o.type_champ <> 'booleen' AND (
                b.champs_specifiques -> o.cle ? o.option
                OR b.champs_specifiques ->> o.cle = o.option))
         )::integer AS nb,
         count(b.id) FILTER (WHERE b.champs_specifiques ? o.cle)::integer AS nb_champ
    FROM options o
    LEFT JOIN base b ON NOT EXISTS (
      SELECT 1 FROM jsonb_each(coalesce(p_champs, '{}'::jsonb)) AS e(cle, val)
      WHERE e.cle <> o.cle AND NOT (
        (jsonb_typeof(e.val) = 'boolean'
           AND coalesce(b.champs_specifiques -> e.cle, 'false'::jsonb) = e.val)
        OR (jsonb_typeof(e.val) = 'array' AND EXISTS (
           SELECT 1 FROM jsonb_array_elements_text(e.val) AS opt(txt)
           WHERE b.champs_specifiques -> e.cle ? opt.txt
              OR b.champs_specifiques ->> e.cle = opt.txt))
      )
    )
   GROUP BY o.cle, o.option, o.label, o.type_champ, o.filtre_rapide, o.ordre_affichage
)
SELECT * FROM comptes
UNION ALL
SELECT '__budget', '', 'Budget', 'meta', false, -2,
       (SELECT count(*)::integer FROM public.prestataires_zone_budget(
          p_categorie_mere, p_categorie_fille, p_zones, p_ville_lat, p_ville_lng,
          p_rayon_km, p_zone_region, NULL, NULL, p_note_min, p_avec_avis, true, false
        ) b WHERE b.prix_depart IS NOT NULL),
       (SELECT count(*)::integer FROM public.prestataires_zone_budget(
          p_categorie_mere, p_categorie_fille, p_zones, p_ville_lat, p_ville_lng,
          p_rayon_km, p_zone_region, NULL, NULL, p_note_min, p_avec_avis, true, false
        ) b WHERE b.prix_depart IS NOT NULL)
UNION ALL
SELECT '__note', '', 'Note des mariés', 'meta', false, -1,
       (SELECT count(*)::integer FROM public.prestataires_zone_budget(
          p_categorie_mere, p_categorie_fille, p_zones, p_ville_lat, p_ville_lng,
          p_rayon_km, p_zone_region, p_budget_min, p_budget_max, NULL, false, false, true
        ) b WHERE coalesce(b.note_moyenne, 0) > 0),
       (SELECT count(*)::integer FROM public.prestataires_zone_budget(
          p_categorie_mere, p_categorie_fille, p_zones, p_ville_lat, p_ville_lng,
          p_rayon_km, p_zone_region, p_budget_min, p_budget_max, NULL, false, false, true
        ) b WHERE coalesce(b.note_moyenne, 0) > 0);
$$;

REVOKE ALL ON FUNCTION public.filtrer_prestataires(uuid, uuid, text[], double precision, double precision, integer, text, integer, integer, real, boolean, jsonb, text, integer, integer) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.compter_options_filtres(uuid, uuid, text[], double precision, double precision, integer, text, integer, integer, real, boolean, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.filtrer_prestataires(uuid, uuid, text[], double precision, double precision, integer, text, integer, integer, real, boolean, jsonb, text, integer, integer) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.compter_options_filtres(uuid, uuid, text[], double precision, double precision, integer, text, integer, integer, real, boolean, jsonb) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.prestataires_zone_budget(uuid, uuid, text[], double precision, double precision, integer, text, integer, integer, real, boolean, boolean, boolean) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.prerender_snapshot_version()
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public'
AS $$ SELECT '4'::text $$;