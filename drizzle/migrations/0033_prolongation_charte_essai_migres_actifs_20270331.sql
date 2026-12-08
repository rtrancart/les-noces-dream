-- ===== Étape 0 : sauvegarde =====
CREATE TABLE public.backup_charte_promo_20261208 AS
SELECT p.id AS prestataire_id, p.origine, p.statut, p.charte_exemptee_jusqua, p.charte_signee_le,
       p.magic_link_envoye_le, p.compte_active_le, p.updated_at AS prestataire_updated_at,
       a.id AS abonnement_id, a.fin_essai_le, a.statut AS statut_abonnement,
       a.updated_at AS abonnement_updated_at, now() AS sauvegarde_le
FROM public.prestataires p
LEFT JOIN public.abonnements a ON a.prestataire_id = p.id;

ALTER TABLE public.backup_charte_promo_20261208 ADD PRIMARY KEY (prestataire_id);

CREATE TABLE public.backup_charte_promo_20261208_code (
  nom text PRIMARY KEY,
  definition text NOT NULL,
  sauvegarde_le timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.backup_charte_promo_20261208 TO authenticated;
GRANT ALL ON public.backup_charte_promo_20261208 TO service_role;
GRANT SELECT ON public.backup_charte_promo_20261208_code TO authenticated;
GRANT ALL ON public.backup_charte_promo_20261208_code TO service_role;

ALTER TABLE public.backup_charte_promo_20261208 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backup_charte_promo_20261208_code ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins lisent la sauvegarde charte promo"
ON public.backup_charte_promo_20261208 FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Admins lisent le code sauvegarde charte promo"
ON public.backup_charte_promo_20261208_code FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

INSERT INTO public.backup_charte_promo_20261208_code (nom, definition) VALUES
  ('get_promo_eligibility', pg_get_functiondef('public.get_promo_eligibility(uuid)'::regprocedure)),
  ('set_fin_essai_migration', pg_get_functiondef('public.set_fin_essai_migration()'::regprocedure)),
  ('trg_set_fin_essai_migration',
     (SELECT pg_get_triggerdef(t.oid) FROM pg_trigger t
      WHERE t.tgname = 'trg_set_fin_essai_migration' AND t.tgrelid = 'public.prestataires'::regclass));

-- ===== Étape 3 : exemption de charte des migrés actifs =====
SELECT set_config('app.allow_exemption_write', 'on', true);
ALTER TABLE public.prestataires DISABLE TRIGGER update_prestataires_updated_at;

UPDATE public.prestataires
SET charte_exemptee_jusqua = '2027-03-31 23:59:59 Europe/Paris'::timestamptz
WHERE origine = 'migration'::public.origine_prestataire
  AND statut = 'actif'::public.statut_prestataire
  AND (charte_exemptee_jusqua IS NULL
       OR charte_exemptee_jusqua < '2027-03-31 23:59:59 Europe/Paris'::timestamptz);

ALTER TABLE public.prestataires ENABLE TRIGGER update_prestataires_updated_at;
SELECT set_config('app.allow_exemption_write', 'off', true);

-- ===== Étape 4 : fin d'essai des migrés actifs =====
ALTER TABLE public.abonnements DISABLE TRIGGER trg_brevo_sync_abonnement;

UPDATE public.abonnements a
SET fin_essai_le = '2027-03-31 23:59:59 Europe/Paris'::timestamptz
FROM public.prestataires p
WHERE p.id = a.prestataire_id
  AND p.origine = 'migration'::public.origine_prestataire
  AND p.statut = 'actif'::public.statut_prestataire
  AND a.fin_essai_le IS DISTINCT FROM '2027-03-31 23:59:59 Europe/Paris'::timestamptz;

ALTER TABLE public.abonnements ENABLE TRIGGER trg_brevo_sync_abonnement;

-- L'activation d'un migré ne recalcule plus la fin d'essai : une date existante est conservée.
-- Sans date (fiche réactivée plus tard), jamais avant le 31/03/2027.
CREATE OR REPLACE FUNCTION public.set_fin_essai_migration()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.origine = 'migration'::public.origine_prestataire
     AND NEW.user_id IS NOT NULL
     AND OLD.user_id IS NULL
     AND NEW.compte_active_le IS NOT NULL THEN
    UPDATE public.abonnements
    SET fin_essai_le = greatest('2027-03-31 23:59:59 Europe/Paris'::timestamptz,
                                NEW.compte_active_le + INTERVAL '90 days'),
        updated_at = now()
    WHERE prestataire_id = NEW.id
      AND fin_essai_le IS NULL;
  END IF;
  RETURN NULL;
END;
$function$;

-- ===== Étape 5 : offre de lancement =====
CREATE OR REPLACE FUNCTION public.get_promo_eligibility(p_prestataire_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_presta       record;
  v_abo_statut   public.statut_abonnement;
  v_deadline     timestamptz;
  v_plancher     constant timestamptz := '2026-12-31 23:59:59 Europe/Paris'::timestamptz;
  v_prix_promo   constant jsonb := jsonb_build_object(
                    'standard_mensuel', 49,
                    'standard_annuel', 529,
                    'premium_mensuel', 89,
                    'premium_annuel', 930);
  v_prix_normaux constant jsonb := jsonb_build_object(
                    'standard_mensuel', 89,
                    'standard_annuel', 948,
                    'premium_mensuel', 149,
                    'premium_annuel', 1548);
  v_raison       text;
BEGIN
  SELECT id, user_id, origine, magic_link_envoye_le INTO v_presta
  FROM public.prestataires WHERE id = p_prestataire_id;

  IF v_presta.id IS NULL THEN
    v_raison := 'prestataire_introuvable';
  ELSIF NOT COALESCE(
          (auth.uid() IS NOT NULL AND auth.uid() = v_presta.user_id)
          OR public.has_role(auth.uid(), 'admin')
          OR public.has_role(auth.uid(), 'super_admin'), false) THEN
    RETURN jsonb_build_object(
      'eligible', false,
      'raison_non_eligible', 'non_autorise',
      'date_limite', NULL,
      'jours_restants', NULL,
      'prix_promo', v_prix_promo,
      'prix_normaux', v_prix_normaux);
  ELSIF v_presta.origine IS DISTINCT FROM 'migration'::public.origine_prestataire THEN
    v_raison := 'non_migre';
  ELSE
    -- Date limite propre à chaque prestataire : la plus tardive entre le 31/12/2026 (Paris)
    -- et l'invitation + 90 jours. Sans invitation : 31/12/2026.
    v_deadline := greatest(v_plancher, v_presta.magic_link_envoye_le + interval '90 days');

    SELECT statut INTO v_abo_statut
    FROM public.abonnements
    WHERE prestataire_id = p_prestataire_id
    ORDER BY created_at DESC
    LIMIT 1;

    IF v_abo_statut IN ('actif'::public.statut_abonnement,
                        'en_retard'::public.statut_abonnement,
                        'en_pause'::public.statut_abonnement) THEN
      v_raison := 'abonnement_payant_actif';
    ELSIF now() >= v_deadline THEN
      v_raison := 'offre_terminee';
    END IF;
  END IF;

  IF v_raison IS NOT NULL THEN
    RETURN jsonb_build_object(
      'eligible', false,
      'raison_non_eligible', v_raison,
      'date_limite', NULL,
      'jours_restants', NULL,
      'prix_promo', v_prix_promo,
      'prix_normaux', v_prix_normaux);
  END IF;

  RETURN jsonb_build_object(
    'eligible', true,
    'raison_non_eligible', NULL,
    'date_limite', v_deadline,
    'jours_restants', greatest(0, ceil(extract(epoch from (v_deadline - now())) / 86400))::int,
    'prix_promo', v_prix_promo,
    'prix_normaux', v_prix_normaux);
EXCEPTION WHEN OTHERS THEN
  RETURN jsonb_build_object(
    'eligible', false,
    'raison_non_eligible', 'erreur_interne',
    'date_limite', NULL,
    'jours_restants', NULL,
    'prix_promo', v_prix_promo,
    'prix_normaux', v_prix_normaux);
END;
$function$;