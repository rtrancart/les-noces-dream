# Feuille de route — Refonte de la page de résultats

- [x] Base : colonne `filtre_rapide`, RPC de filtrage et de comptage, vue publique enrichie, index, version de pré-rendu
- [x] Lib `filtresPrestataires.ts` : état URL, seuil de visibilité, logique ET/OU + tests
- [x] Card `CartePrestataire.tsx`
- [x] Panneau de filtres `PanneauFiltres.tsx`
- [x] Page fusionnée `PrestatairesListe.tsx`
- [x] Vue carte `CarteResultats.tsx`
- [x] Événements GA4
- [x] `/recherche` alignée sur les nouvelles cards et la carte
- [x] Tests unitaires + contrôles navigateur + HTML pré-rendu

Reste en dehors de cette demande : la recapture nocturne des pages catégorie (version de pré-rendu passée à 4) et le remplissage des champs de catégorie par les prestataires, qui fera apparaître les filtres aujourd'hui masqués.
