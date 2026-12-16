ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS mot_de_passe_defini_le timestamptz;

COMMENT ON COLUMN public.profiles.mot_de_passe_defini_le IS
  'Date à laquelle le titulaire a choisi lui-même son mot de passe (inscription, activation par invitation, réinitialisation). NULL = compte invité qui n''a jamais défini de mot de passe. auth.users.encrypted_password n''est jamais vide (mot de passe aléatoire à la création) et ne peut pas servir à cette détection.';

ALTER TABLE public.profiles DISABLE TRIGGER update_profiles_updated_at;

UPDATE public.profiles pr
SET mot_de_passe_defini_le = CASE
  WHEN NOT EXISTS (
    SELECT 1 FROM public.prestataires p
    WHERE p.user_id = pr.id AND p.origine IN ('migration', 'inscription_admin')
  ) THEN pr.created_at
  WHEN pr.cgu_version_acceptee = 'v1.0' AND pr.cgu_acceptees_le IS NOT NULL THEN pr.cgu_acceptees_le
  ELSE (
    SELECT min(s.created_at)
    FROM auth.sessions s
    JOIN auth.mfa_amr_claims c ON c.session_id = s.id
    WHERE s.user_id = pr.id AND c.authentication_method = 'password'
  )
END
WHERE pr.mot_de_passe_defini_le IS NULL;

ALTER TABLE public.profiles ENABLE TRIGGER update_profiles_updated_at;