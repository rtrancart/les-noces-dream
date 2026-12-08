ALTER TABLE public.prestataires DISABLE TRIGGER trg_brevo_sync_prestataire;

UPDATE public.prestataires
SET statut = 'archive'::public.statut_prestataire,
    motif_suspension = 'admin'::public.motif_suspension_enum
WHERE id IN ('8c63799a-1a7c-41f8-8327-421ad4ea3da7', 'f0d68add-9201-4b9b-8f4a-24fe84a76163')
  AND statut = 'actif'::public.statut_prestataire
  AND user_id IS NULL;

INSERT INTO public.logs_admin (admin_id, action, entite, entite_id, details)
VALUES
 (NULL, 'archivage_doublon', 'prestataires', '8c63799a-1a7c-41f8-8327-421ad4ea3da7',
  jsonb_build_object('motif','doublon','fiche_conservee','32832f7c-92b1-4801-a5fa-afaef2f63cea','ancien_slug','pret-a-aimer-2','slug_conserve','pret-a-aimer')),
 (NULL, 'archivage_doublon', 'prestataires', 'f0d68add-9201-4b9b-8f4a-24fe84a76163',
  jsonb_build_object('motif','doublon','fiche_conservee','e1abde92-96eb-48ed-a4f4-f5864da7784a','ancien_slug','octa-joaillier','slug_conserve','octa-joaillerie'));

ALTER TABLE public.prestataires ENABLE TRIGGER trg_brevo_sync_prestataire;