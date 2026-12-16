# Roadmap — Gabarit de page catégorie SEO/GEO/UX

## Date de l’offre de lancement dans Brevo
- [x] Centraliser la date limite existante et ajouter FIN_OFFRE_LANCEMENT aux synchronisations.
- [x] Déployer et vérifier les 14 imports terminés : 3 454 contacts présentés, 3 adresses invalides rejetées (inchangées). Dates relues sur migrés/non-migré et synchronisation individuelle vérifiée ; aucune campagne de relance envoyée.

## Liens des fiches à valider
- [x] Lire et modifier le filtre statut depuis l’URL ; cibler « À valider » depuis les alertes et les nouvelles notifications.
- [x] Vérifier les tests et la navigation admin ; déployer la notification corrigée.

## Images sans recadrage serveur (10 décembre)
- [x] Ajouter resize=contain à tous les presets et full (2000 px, qualité 85) à la lightbox, sans changement CSS.
- [x] Vérifier les tests, tous les appels, les dimensions reçues et la lightbox d'Anjou Saveurs (ordinateur et mobile).

## Réparation CSS du pré-rendu (18 novembre)
- [x] Confirmer les liens CSS, HTTP, MIME, robots et CSP sur accueil, catégorie et fiche.
- [x] Rendre les snapshots indépendants des anciens fichiers CSS de publication et réparer les snapshots existants sans changer le design.
- [x] Déployer, vérifier le rendu des trois pages et distinguer les contrôles de Search Console restant à faire.
- [ ] Nouvelle capture dans Search Console : nécessite le test en direct côté Google.

## Fait
- [x] A. Modèle de données catégories : seo_intro, seo_body, faq, meta_title, meta_description, nom_singulier, genre (+ vue categories_compteurs, GRANT anon/authenticated)
- [x] A bis. Seed nom_singulier/genre des 47 catégories + contenu éditorial « Lieux de réception »
- [x] B. Template : src/lib/categorieLabels.ts (accords), refonte de PrestatairesListe.tsx (fil d'ariane, H1 corrigé, réponse d'emblée, grille, conseils markdown, chips filles, FAQ <details>, maillage régions + blog, « Mis à jour le »), metas auto surchargeables
- [x] B bis. ProviderCard : note masquée sans avis (badge « Nouveau »), alt image nom + catégorie + ville, CTA « Voir la fiche »
- [x] C. JSON-LD : ItemList sur toute la grille, BreadcrumbList, FAQPage alimenté par le champ faq (FAQ codées en dur supprimées), aucun AggregateRating sans avis
- [x] D1. prerender-serve : snapshot servi seulement si à jour, sans erreur, empreintes identiques, non périmé (≤ 168 h) ; sinon application normale
- [x] D2. prerender-snapshots-batch : contrôle de complétude des pages catégorie (nb de fiches capturées vs base), snapshot incomplet refusé et reprogrammé
- [x] D3. Signal __PRERENDER_READY__ posé après catégorie, comptage, prestataires, éditorial, FAQ et maillage
- [x] D4. Empreinte de changement élargie aux nouveaux champs + articles liés ; enregistrement en admin ⇒ remise en file immédiate
- [x] D5. Surveillance : alerte « Pages bloquées avant publication aux moteurs » (abandon ou attente > 12 h)
- [x] D6. Sitemap : lastmod déjà par page (vérifié côté base), aucune date globale
- [x] E. Admin catégories : éditeur complet (markdown + aperçu, FAQ répétable, metas avec compteur et aperçu SERP, nom_singulier/genre obligatoires, compteur lecture seule, lien « Voir la page », date de modif)

## Reste (bloqué sur publication)
- [ ] Capture réelle + contrôle du HTML servi à Googlebot sur /prestataires/lieux-de-reception, une catégorie fille et une catégorie féminine : à faire APRÈS publication (le moteur de capture rend le site publié)

# Roadmap — Réactivation lissée des relances migrés M-02 → M-04
- [ ] cron-migration-relances : paramètre `limit` (défaut 50), tri chronologique, exclusion email_verifie = 'invalid'
- [ ] Séquence stricte : M-03 exige migration_m02_envoye_le ≤ now()-5j ; M-04 exige migration_m03_envoye_le ≤ now()-5j
- [ ] pg_cron : migration-relance-m02 (08h15 UTC), m03 (08h20 UTC), m04 (08h25 UTC) avec secret Vault email_queue_service_role_key


# Roadmap — Confirmation d'email des mariés
- [x] Après confirmation : message de bienvenue + arrivée dans l'espace marié (/mon-compte)
- [x] Lien déjà utilisé / expiré : message clair au lieu de l'erreur brute dans l'adresse

# Roadmap — Atelier IA étape 3 (assistant)
- [x] Tables conversations/messages/retours, droits stricts, recherche CTE min-max, complément hors zone
- [x] Assistant dans la passerelle (outil de recherche, garde-fou id_invente, résumé toutes les 10 réponses)
- [x] Onglet « Retours Atelier » dans Coûts IA ; tests de comportement
- [x] Écrans /atelier + entrée de menu + suivi GTM — en attente de la maquette de Rodolphe

## Atelier – interface (maquette PDF LesNoces.net reçue le 12/11)
- [x] Étiquettes courtes entières (« DJ ») dans le bonus + nouveau test DJ
- [x] Détail des tokens du test château (système, outil, historique, résultat)
- [x] /atelier : accueil + barre d'onglets (mobile) / colonne (ordinateur), assistant, onglets Notre style / Planning / Livret « Bientôt disponible »
- [x] Captures 390 px et ordinateur

## Atelier IA – Étape 5 Planning
- [x] Tables modèles + tâches couple, synchro en base, 38 modèles avec messages assistant
- [x] Onglet Planning, accueil (progression + À faire ce mois-ci), back-office Modèles de planning
- [x] Tests sur le compte couple de test + captures

- [x] Export KPI quotidien Google Sheets (code + calcul vérifiés)
- [ ] Clé du compte de service Google + identifiant de la feuille (attente utilisateur), puis rattrapage 01/10 → hier

## Dimensions des photos prestataire
- [x] Table prestataires_photos_dimensions, enregistrement à l'envoi (espace pro + back-office), règles d'envoi alignées
- [x] Rattrapage des photos existantes : 12 696 mesurées, 3 abandonnées (Unsplash 404, fiches suspendues)
- [x] Galerie de la fiche refaite (scène + vignettes, carrousel mobile, aucun recadrage)
- [x] prerender_snapshot_version() = 3 (recapture par la tâche de nuit ; le site doit être publié avant)
- [ ] En attente de décision de Rodolphe : règles d'envoi sur le formulaire de création de fiche ; liste admin « Photos sous 800×600 » ; cartes « Prestataires similaires » encore recadrées ; décalage du pied de page sur mobile
