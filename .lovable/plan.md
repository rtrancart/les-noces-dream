# Filtrer la liste admin sur les fiches à valider depuis le lien de notification

## Constat vérifié

- Quand un prestataire soumet sa fiche, `src/pages/prestataire/Profil.tsx` passe son statut à `en_attente`, puis appelle la fonction `notify-nouvelle-soumission`.
- Cette fonction construit le lien `const lienBackOffice = ${siteUrl}/admin/prestataires` (ligne 50) sans aucun filtre. Elle l'envoie dans l'email « Nouvelle fiche à valider » (bouton « Ouvrir le back-office ») et dans la notification interne.
- La page `src/pages/admin/Prestataires.tsx` ne lit pas l'URL : son filtre `filterStatut` démarre à `"tous"`. Le lien ouvre donc la liste complète.
- Le tableau de bord admin a deux liens du même type : l'alerte « N prestataire(s) en attente de validation » et le « Voir tout » de la carte « Prestataires en attente de validation ».

## Ce qui sera fait

### 1. La liste admin lit le filtre depuis l'URL

`src/pages/admin/Prestataires.tsx` :

- Le filtre statut se initialise depuis `?statut=...` (exemple : `/admin/prestataires?statut=en_attente`).
- Une valeur inconnue ou absente ramène à « Tous ».
- Quand l'admin clique une carte de statut ou change la liste déroulante, l'URL est mise à jour (param retiré pour « Tous »), pour que le lien reste partageable et que le bouton retour fonctionne.

### 2. Les liens pointent vers la liste filtrée

- Fonction `notify-nouvelle-soumission` : lien → `/admin/prestataires?statut=en_attente` (email + notification interne).
- Tableau de bord admin : alerte « N prestataires en attente de validation » et « Voir tout » de la carte « Prestataires en attente de validation » → même adresse.
- La carte « Prestataires » du haut de page et l'action rapide « Nouveau prestataire » restent sur la liste complète.

### 3. Test

Un test vérifie la règle : `?statut=en_attente` ouvre la liste sur « À valider », une valeur inconnue ou absente ouvre « Tous », et le lien de notification contient bien le filtre.

### 4. Mise en ligne

Redéploiement de la fonction `notify-nouvelle-soumission` (le lien est construit côté serveur).

## Détails techniques

- Paramètre d'URL : `statut`, valeur = un des statuts existants (`en_attente` pour « À valider`).
- Lecture via `useSearchParams` (déjà utilisé dans `src/pages/admin/Demandes.tsx`), écriture avec `replace: true` pour ne pas polluer l'historique.
- La valeur lue est contrôlée contre la liste des statuts connus avant d'être appliquée.

## Ce qui n'est pas touché

- Le statut posé à la soumission (`en_attente`), le contenu et le design de l'email, la logique de validation.
- Le paramètre `?focus=` envoyé par la demande de réactivation d'archive : la liste ne le gère pas aujourd'hui. Signalé, non corrigé.
