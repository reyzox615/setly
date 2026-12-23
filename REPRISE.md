# SETLY : reprise
PWA sans framework, GitHub Pages (reyzox615/setly), données dans localStorage 'setly-v2', sync GitHub (dépôt privé setly-data).
Fichiers : app.js (écrans, séances, historique, bilan, progrès), body.js (muscles, fiches), body3d.js + muscles.bin (3D), coach.js (choix des muscles), photos.js, sync.js, sw.js (augmenter la version à chaque livraison).

## Fait
Historique et bilan, choix des muscles avec séance générée, 3D où chaque zone musculaire a une fiche, photos, remplacement simple, sync.

## Reste
1. Séance en direct : un exercice à la fois, validation des séries, précédent/suivant.
2. Alternatives expliquées (pourquoi, muscles, matériel, différences).
3. Fiches complètes : départ, respiration, sensations, difficulté ; vérifier chaque photo.
4. Fiche par muscle anatomique (localisation, rôle propre).
5. Progression : volume, calendrier, comparaisons, charge cible selon l'effort ressenti.
6. Navigation Aujourd'hui / Corps / Historique / Progression / Profil.
7. Sync sécurisée (Supabase avec connexion), après export JSON, sans supprimer setly-data.

## Modèle 3D
Z-Anatomy / BodyParts3D, CC BY-SA 4.0 : garder le crédit ; muscles.bin (simplifié, regroupé) reste sous la même licence.
