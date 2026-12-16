# Plan — Refonte de la page de résultats prestataires

## Décisions actées

- `/recherche` reste en ligne, même présentation (nouvelles cards + carte), sans filtres propres à une catégorie. Aucune redirection vers `/recherche` n'est ajoutée (règle permanente du projet).
- Le doré reste `#A57D27`. La charte ne change pas.
- Un filtre trop peu renseigné est masqué, et réapparaît dès que les données arrivent.

## Ce qui existe déjà (vérifié dans le code et en base)

| Besoin | Composant existant à réutiliser |
|---|---|
| Module de localisation | `src/components/LocationPicker.tsx` (autocomplete api-adresse + régions/départements/DOM + rayon, Drawer mobile / Popover desktop) |
| Cards | `src/components/search/ProviderCard.tsx` (à étendre) |
| Carte | `src/components/search/SearchMap.tsx` (Leaflet + OpenStreetMap) |
| Catégories | `src/components/CategoryPicker.tsx` |
| Devis | `src/components/fiche/FicheDevisDialog.tsx` (RPC `soumettre_demande_devis`) |
| Favoris | `src/components/favoris/FavoriButton.tsx` |
| Images | `src/lib/images.ts` (presets `cover` 1200, `vignette` 220, `full` 2000) |
| Libellés | `src/lib/categorieLabels.ts` (H1, singulier, genre) |
| Suivi | `src/lib/analytics.ts` → `trackEvent()` (GA4 + dataLayer, garde anti-robots) |
| Données | vue `prestataires_public`, tri par défaut `score_tri` |

Contraintes vérifiées :

- `champs_categories` : types `texte, nombre, booleen, liste, date, multi_choix` ; colonnes `visible_public`, `ordre_affichage`, `groupe`, `filtrable`. **Aucune colonne `filtre_rapide`.**
- Index GIN déjà présent sur `prestataires.champs_specifiques`.
- Aucune RPC de filtrage n'existe : seul `rechercher_prestataires` (Atelier IA, service_role) est en base.
- `taux_reponse` et `taux_reponse_nb_demandes_90j` existent sur `prestataires` mais **pas dans `prestataires_public`**.
- Photographes / Vidéastes (`photographe-videaste`) : 358 fiches actives, **3** avec des champs catégorie renseignés, **13** avec un `prix_depart`, **0** avis, **0** vérifié, **0** premium, 355 géolocalisées.
- Le pré-rendu attend `data-prerender-ready` et calcule l'empreinte d'une page catégorie à partir de **toutes** ses fiches.

## Étape 0 — Seuil de visibilité des filtres

Constante unique `SEUIL_FILTRE_VISIBLE = 5` dans `src/lib/filtresPrestataires.ts`, appliquée à trois endroits :

- **Filtres propres à la catégorie** (panneau + chips rapides) : le filtre n'apparaît que si au moins 5 fiches actives de la catégorie le renseignent. Une option à 0 reste visible mais grisée.
- **Filtres communs Budget et Note** : masqués tant que moins de 5 fiches de la catégorie ont un `prix_depart` (Budget) ou une note (Note).
- **Tris « Mieux notés » et « Prix croissant »** : masqués dans le même cas. « Pertinence » reste toujours disponible ; « Plus proches » apparaît dès qu'un lieu est choisi.

Le lieu + rayon reste toujours proposé, quel que soit le remplissage.

**Conséquence assumée** : aujourd'hui aucune catégorie n'atteint ce seuil (maximum 3 fiches renseignées pour Photographes / Vidéastes, 13 avec un prix, 0 avec une note). Le panneau ne montrera donc que Lieu + rayon, et le seul tri disponible sera « Pertinence ». Filtres et tris réapparaîtront automatiquement dès que les fiches seront remplies, sans toucher au code.

## Étape 1 — Base de données (migration `0040_filtres_prestataires.sql`)

1. `alter table champs_categories add column filtre_rapide boolean not null default false;`
2. Deux RPC `security definer` exécutables par le public :
   - `filtrer_prestataires(...)` : catégorie mère/fille, zones, ville + rayon, budget min/max, note min, « avec avis », `p_champs jsonb`, tri (`pertinence | note | prix_asc | distance`), `p_limite` / `p_decalage`. Retourne les colonnes de la card + `nb_total`.
   - `compter_options_filtres(...)` : mêmes filtres, retourne `(champ, option, nb)` — chaque option comptée en appliquant les autres filtres actifs.
3. `taux_reponse` et `taux_reponse_nb_demandes_90j` ajoutés à `prestataires_public`.
4. Index d'appui : GIN existant conservé ; index partiel `(categorie_mere_id, score_tri) where statut = 'actif'`.
5. `prerender_snapshot_version()` incrémentée → les pages catégorie sont recapturées.

Aucune donnée de fiche n'est modifiée.

## Étape 2 — Page fusionnée `src/pages/PrestatairesListe.tsx`

Ordre des blocs : header → pastille catégorie + lieu (ouvre `LocationPicker`) → chips rapides (bouton « Filtres » avec pastille de compte, puis 3 à 5 chips `filtre_rapide`) → fil d'Ariane + H1 (**aucune ligne de confiance** sous le H1) → « L'essentiel » replié derrière « En savoir plus » (texte toujours présent dans le HTML) → barre de résultats (un seul chiffre + tri) → cards → « Voir plus » (24 par lot, « X sur Y affichés ») → bloc SEO (liens par région + FAQ `<details>` + JSON-LD FAQPage) → bouton flottant « Carte ». Aucun encart guide n'est inséré dans la liste.

- Tri par défaut inchangé (`score_tri`).
- État 100 % dans l'URL : `?tri=&budget=&note=&avis=&lieu=&ville=&rayon=&page=` plus un paramètre par champ catégorie (`?style=reportage,editorial&drone=1`). Le bouton retour restaure l'état.
- Canonical vers `/prestataires/<slug>` sans paramètre + `noindex` dès qu'un filtre est actif.
- `usePrerenderStatus('ready')` dès le premier lot chargé.
- JSON-LD ItemList alimenté par une requête légère (slug + nom de toutes les fiches de la catégorie) : le snapshot n'affiche que le premier lot, mais Google continue de découvrir toutes les fiches.
- **État vide** : si les filtres ne ramènent aucun résultat, un message explicite remplace la grille, avec un bouton « Retirer le dernier filtre » et, si un lieu avec rayon est actif, un bouton « Élargir le rayon » (25 → 50 → 100 → France). Le bloc SEO et la FAQ restent affichés.

## Étape 3 — Panneau de filtres `src/components/search/PanneauFiltres.tsx`

- Bottom sheet plein écran sur mobile (`vaul`, déjà installé), panneau latéral sur desktop.
- En haut : croix, titre « Filtres », bouton « Effacer ».
- Lieu : `LocationPicker` tel quel, inchangé, + rayon 25 / 50 / 100 / France.
- Budget : fourchettes sur `prix_depart`, en remplacement des boutons €/€€/€€€/€€€€. Les fiches sans prix ne sont exclues que si un budget est choisi. Bloc masqué si moins de 5 fiches de la catégorie ont un prix.
- Note des mariés : 4 et +, 4,5 et +, « Avec avis uniquement ». Bloc masqué si moins de 5 fiches de la catégorie ont une note.
- Section catégorie : fond `#FAF8F5`, surtitre « SPÉCIFIQUE À LA CATÉGORIE », nom de la catégorie. `booleen` → case ; `liste` et `multi_choix` → chips à choix multiple (OU dans un même champ) ; `nombre` → slider avec minimum ; `texte` et `date` → ignorés. Entre deux champs, logique ET.
- Pied collant : « Tout effacer » + bouton principal « Voir N [catégorie] », compteur mis à jour en direct.
- Les filtres du panneau s'appliquent au clic sur ce bouton ; les chips rapides s'appliquent immédiatement.
- Aucun filtre de date ni de disponibilité.

## Étape 4 — Cards `src/components/search/CartePrestataire.tsx`

Photo 4:3 (preset `cover` 1200) avec compteur « 1 / N » et swipe mobile (embla, déjà installé) ; badge « Vérifié » si `est_verifie` ; cœur favori ; nom + note « ★ 4,9 (23) » ou badge « Nouveau » jamais « 0 ★ » ; ville (département) · région, plus la distance en km si un lieu est choisi ; 2 à 4 tags (champs `filtre_rapide` d'abord, puis booléens vrais) ; « Dès X € » si `prix_depart` ; « Très réactif » si `taux_reponse ≥ 90` et au moins 3 demandes ; bouton « Demander un devis » ouvrant `FicheDevisDialog` prérempli. Un clic ailleurs sur la card ouvre `/prestataire/[slug]`. Téléphone jamais affiché. Zones cliquables ≥ 44 px.

## Étape 5 — Vue carte

- Nouveau `CarteResultats.tsx` : repères en pastille de prix (« 1 800 € ») ou nom abrégé, fiches proches regroupées en cercles numérotés (`leaflet.markercluster` à ajouter), repère sélectionné en `#2A2520` avec texte blanc.
- Bouton « Rechercher dans cette zone » après un déplacement de la carte.
- Carrousel horizontal de cards compactes en bas, synchronisé avec les repères dans les deux sens.
- Header compact : flèche retour, catégorie, rappel du lieu, du rayon et du nombre de filtres, icône pour ouvrir les filtres.
- Desktop ≥ 1024 px : liste + carte côte à côte. Mobile : bascule par le bouton flottant.
- Filtres et lieu conservés de part et d'autre.

## Étape 6 — Suivi GA4

`trackEvent()` avec `filter_apply`, `quick_filter_toggle`, `sort_change`, `view_toggle`, `load_more`, `select_item`. Les événements et conversions existants (`recherche`, `vue_profil`, envoi de devis, affichage du téléphone) sont conservés.

## Étape 7 — `/recherche`

Même page, mêmes nouvelles cards et même carte, sans filtres propres à une catégorie. `CategoryPicker` et `LocationPicker` restent en haut.

## Étape 8 — Tests

- `src/lib/filtresPrestataires.test.ts` : allers-retours URL ↔ état, logique ET entre champs et OU dans un champ, seuil de visibilité, budget qui n'exclut les fiches sans prix que si un budget est choisi.
- Contrôle SQL des deux RPC sur la catégorie photographes : résultats, `nb_total`, options à 0 grisées.
- Playwright mobile : ouvrir une catégorie, poser deux filtres, vérifier l'URL, le retour arrière, le compteur du pied de panneau, « Voir plus », la bascule carte, et l'état vide avec ses deux boutons de sortie.
- Vérifier le HTML pré-rendu d'une catégorie : texte SEO et FAQ présents.
