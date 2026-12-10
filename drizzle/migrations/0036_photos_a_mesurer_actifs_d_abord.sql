CREATE OR REPLACE FUNCTION public.photos_prestataires_a_mesurer(p_limite integer DEFAULT 100, p_max_tentatives integer DEFAULT 3)
RETURNS TABLE (prestataire_id uuid, url text, tentatives integer, reste bigint)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH photos AS (
    SELECT p.id AS prestataire_id, p.photo_principale_url AS url, (p.statut = 'actif') AS actif
    FROM public.prestataires p
    WHERE p.photo_principale_url IS NOT NULL AND btrim(p.photo_principale_url) <> ''
    UNION
    SELECT p.id, g.url, (p.statut = 'actif')
    FROM public.prestataires p
    CROSS JOIN LATERAL unnest(p.urls_galerie) AS g(url)
    WHERE g.url IS NOT NULL AND btrim(g.url) <> ''
  ),
  a_faire AS (
    SELECT ph.prestataire_id, ph.url, ph.actif, coalesce(d.tentatives, 0) AS tentatives
    FROM photos ph
    LEFT JOIN public.prestataires_photos_dimensions d
      ON d.prestataire_id = ph.prestataire_id AND d.url = ph.url
    WHERE d.url IS NULL
       OR ((d.largeur IS NULL OR d.hauteur IS NULL) AND d.tentatives < p_max_tentatives)
  )
  SELECT a.prestataire_id, a.url, a.tentatives, count(*) OVER () AS reste
  FROM a_faire a
  ORDER BY a.actif DESC, a.tentatives, a.prestataire_id, a.url
  LIMIT greatest(1, least(coalesce(p_limite, 100), 500));
$$;

REVOKE EXECUTE ON FUNCTION public.photos_prestataires_a_mesurer(integer, integer) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.photos_prestataires_a_mesurer(integer, integer) TO service_role;