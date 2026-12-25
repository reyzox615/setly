# SETLY : reprise
PWA sans framework, GitHub Pages (reyzox615/setly), données dans localStorage 'setly-v2', sync GitHub (dépôt privé setly-data).
Fichiers : app.js (écrans, séances, historique, bilan, progrès), body.js (muscles, fiches), body3d.js + muscles.bin (3D), coach.js (choix des muscles), photos.js, sync.js, sw.js (augmenter la version à chaque livraison).

## Fait
Historique et bilan, choix des muscles avec séance générée, 3D où chaque zone musculaire a une fiche, photos, remplacement simple, sync.

## Reste
- Tests sur iPhone.
- Sync par Supabase avec connexion (l'utilisateur doit créer le compte), après export, sans supprimer setly-data.
- Fiche propre à chaque muscle anatomique (aujourd'hui : fiche par groupe + nom touché).

## Modèle 3D
Z-Anatomy / BodyParts3D, CC BY-SA 4.0 : garder le crédit ; muscles.bin (simplifié, regroupé) reste sous la même licence.

## Dernière livraison
Accueil épuré (ui.js : accueil, choix des muscles, profil utile, transitions), intro dans index.html, visage/cou/mains/pieds en gris non cliquable.

## Bibliothèque
lib.js (généré : 93 exercices, photos free-exercise-db, NOPHOTO) et libui.js (recherche, filtres, fiches). Textes partagés par type de mouvement. Inventaire Basic-Fit non vérifié club par club.

## Chrono et images
chrono.js (startedAt/endedAt/durationSec), pics.bin (107 photos vérifiées à l'œil), 11 exercices sans illustration. Salles : marquage manuel (data.gym), aucun inventaire officiel trouvé.

## Corrections du 25/12/2026 (setly-17)
sw.js supprime les anciens caches ; sync.js garde le début qui correspond à la première clôture (plus de durée négative) ; l'import restaure aussi profil et salles.
Limite connue : si la même séance est modifiée sur deux appareils avant une synchronisation, seule la version la plus récente garde ses séries.
