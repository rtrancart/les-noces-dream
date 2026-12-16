DROP FUNCTION public.filtrer_prestataires(uuid, uuid, text[], double precision, double precision, integer, text, integer, integer, real, boolean, jsonb, text, integer, integer);

CREATE FUNCTION public.filtrer_prestataires(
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
  p_decalage integer DEFAULT 0,
  p_ville_texte text DEFAULT NULL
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
 WHERE (p_ville_texte IS NULL OR f.ville ILIKE '%' || p_ville_texte || '%')
   AND NOT EXISTS (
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

GRANT EXECUTE ON FUNCTION public.filtrer_prestataires(uuid, uuid, text[], double precision, double precision, integer, text, integer, integer, real, boolean, jsonb, text, integer, integer, text) TO anon, authenticated, service_role;