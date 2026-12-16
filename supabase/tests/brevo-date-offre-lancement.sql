-- Run with a privileged database test connection; changes no business data.
DO $$
BEGIN
  IF public.date_limite_offre_lancement(NULL) <> '2026-12-31 23:59:59 Europe/Paris'::timestamptz THEN
    RAISE EXCEPTION 'Sans invitation : échéance au 31 décembre';
  END IF;
  IF public.date_limite_offre_lancement('2026-09-10 12:00:00 Europe/Paris') <> '2026-12-31 23:59:59 Europe/Paris'::timestamptz THEN
    RAISE EXCEPTION 'Invitation ancienne : conserver le plancher';
  END IF;
  IF public.date_limite_offre_lancement('2026-11-05 12:00:00 Europe/Paris') <> '2027-02-03 12:00:00 Europe/Paris'::timestamptz THEN
    RAISE EXCEPTION 'Invitation du 5 novembre : 90 jours après';
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.prestataires
    WHERE origine = 'migration'
      AND public.date_limite_offre_lancement(magic_link_envoye_le) IS DISTINCT FROM
          greatest('2026-12-31 23:59:59 Europe/Paris'::timestamptz, magic_link_envoye_le + interval '90 days')
  ) THEN
    RAISE EXCEPTION 'La règle existante doit rester identique pour tous les migrés';
  END IF;
END;
$$;