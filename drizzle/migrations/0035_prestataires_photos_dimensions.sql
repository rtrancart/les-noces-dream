CREATE TABLE public.prestataires_photos_dimensions (
  prestataire_id uuid NOT NULL REFERENCES public.prestataires(id) ON DELETE CASCADE,
  url text NOT NULL,
  largeur integer CHECK (largeur IS NULL OR largeur > 0),
  hauteur integer CHECK (hauteur IS NULL OR hauteur > 0),
  erreur text,
  tentatives integer NOT NULL DEFAULT 0,
  mesure_le timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (prestataire_id, url)
);

COMMENT ON TABLE public.prestataires_photos_dimensions IS
  'Largeur/hauteur natives de chaque photo prestataire (photo_principale_url et urls_galerie), par URL. erreur/tentatives = journal du rattrapage.';

GRANT SELECT ON public.prestataires_photos_dimensions TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.prestataires_photos_dimensions TO authenticated;
GRANT ALL ON public.prestataires_photos_dimensions TO service_role;

ALTER TABLE public.prestataires_photos_dimensions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lecture publique des dimensions des fiches actives"
ON public.prestataires_photos_dimensions FOR SELECT TO anon
USING (public.prestataire_est_actif(prestataire_id));

CREATE POLICY "Lecture des dimensions : fiche active, proprietaire ou admin"
ON public.prestataires_photos_dimensions FOR SELECT TO authenticated
USING (public.prestataire_est_actif(prestataire_id) OR public.can_write_prestataire_photo(prestataire_id::text));

CREATE POLICY "Ajout des dimensions : proprietaire ou admin"
ON public.prestataires_photos_dimensions FOR INSERT TO authenticated
WITH CHECK (public.can_write_prestataire_photo(prestataire_id::text));

CREATE POLICY "Modification des dimensions : proprietaire ou admin"
ON public.prestataires_photos_dimensions FOR UPDATE TO authenticated
USING (public.can_write_prestataire_photo(prestataire_id::text))
WITH CHECK (public.can_write_prestataire_photo(prestataire_id::text));

CREATE POLICY "Suppression des dimensions : proprietaire ou admin"
ON public.prestataires_photos_dimensions FOR DELETE TO authenticated
USING (public.can_write_prestataire_photo(prestataire_id::text));

-- Photos (principale + galerie) encore sans dimensions, pour le rattrapage.
CREATE OR REPLACE FUNCTION public.photos_prestataires_a_mesurer(p_limite integer DEFAULT 100, p_max_tentatives integer DEFAULT 3)
RETURNS TABLE (prestataire_id uuid, url text, tentatives integer, reste bigint)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH photos AS (
    SELECT p.id AS prestataire_id, p.photo_principale_url AS url
    FROM public.prestataires p
    WHERE p.photo_principale_url IS NOT NULL AND btrim(p.photo_principale_url) <> ''
    UNION
    SELECT p.id, g.url
    FROM public.prestataires p
    CROSS JOIN LATERAL unnest(p.urls_galerie) AS g(url)
    WHERE g.url IS NOT NULL AND btrim(g.url) <> ''
  ),
  a_faire AS (
    SELECT ph.prestataire_id, ph.url, coalesce(d.tentatives, 0) AS tentatives
    FROM photos ph
    LEFT JOIN public.prestataires_photos_dimensions d
      ON d.prestataire_id = ph.prestataire_id AND d.url = ph.url
    WHERE d.url IS NULL
       OR ((d.largeur IS NULL OR d.hauteur IS NULL) AND d.tentatives < p_max_tentatives)
  )
  SELECT a.prestataire_id, a.url, a.tentatives, count(*) OVER () AS reste
  FROM a_faire a
  ORDER BY a.tentatives, a.prestataire_id, a.url
  LIMIT greatest(1, least(coalesce(p_limite, 100), 500));
$$;

REVOKE EXECUTE ON FUNCTION public.photos_prestataires_a_mesurer(integer, integer) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.photos_prestataires_a_mesurer(integer, integer) TO service_role;