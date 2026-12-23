// rôle, associer avec, pourquoi, étirement
const MUSCLES = {
'Pectoraux':['Pousser les bras vers l’avant et les rapprocher.','Triceps','Les triceps aident déjà dans tous les mouvements de poussée.','Avant-bras contre un mur, tourne le buste à l’opposé.'],
'Dos':['Tirer les bras vers toi et stabiliser le tronc.','Biceps','Les biceps travaillent déjà quand tu tires.','Accroche-toi à un support et recule le bassin.'],
'Épaules':['Lever et orienter les bras.','Abdominaux','Les abdos te gainent pendant les développés, et l’épaule récupère des gros mouvements.','Ramène un bras tendu contre la poitrine.'],
'Biceps':['Plier le coude.','Dos','Le dos les échauffe, tu les termines ensuite.','Bras tendu derrière, paume contre un mur.'],
'Triceps':['Tendre le coude.','Pectoraux','Ils sont déjà sollicités par les pectoraux.','Coude au plafond, main dans le dos.'],
'Abdominaux':['Enrouler et stabiliser le tronc.','Dos','Ils ne tirent pas les mêmes muscles : l’un récupère pendant que l’autre travaille.','Allongé sur le ventre, redresse doucement le buste.'],
'Quadriceps':['Tendre le genou.','Ischio-jambiers','Travailler l’avant et l’arrière de la cuisse garde un équilibre.','Debout, talon vers la fesse.'],
'Ischio-jambiers':['Plier le genou et tendre la hanche.','Fessiers','Ils tendent la hanche ensemble.','Jambe tendue sur un banc, penche le buste dos droit.'],
'Fessiers':['Tendre la hanche.','Quadriceps','Squats et fentes les font travailler ensemble.','Allongé, cheville sur le genou opposé, tire la cuisse.'],
'Mollets':['Monter sur la pointe des pieds.','Quadriceps','Ils se placent facilement en fin de séance jambes.','Mains au mur, jambe arrière tendue, talon au sol.']
,'Avant-bras':['Plier les poignets et serrer la prise.','Biceps','Ils travaillent ensemble dans les curls.','Bras tendu, tire doucement les doigts vers toi.'],
'Jambe (avant et côté)':['Relever le pied et stabiliser la cheville (dont le tibial antérieur).','Mollets','Avant et arrière de la jambe se complètent.','À genoux, assieds-toi doucement sur les talons.'],
'Pieds':['Bouger les orteils et soutenir la voûte.','Mollets','Les montées sur pointes les sollicitent aussi.','Tire doucement les orteils vers toi.'],
'Mains':['Saisir et manipuler.','Avant-bras','La prise fait travailler les deux.','Écarte les doigts puis relâche.'],
'Adducteurs':['Rapprocher les cuisses.','Fessiers','Ils aident dans les squats et les fentes.','Assis, plantes des pieds jointes.'],
'Hanche':['Plier et stabiliser la hanche.','Abdominaux','Les deux interviennent dans les relevés de jambes.','En fente, avance doucement le bassin.'],
'Thorax':['Stabiliser les omoplates et aider à respirer (dentelé, intercostaux).','Pectoraux','Ils accompagnent les mouvements de poussée.','Bras au-dessus de la tête, penche-toi sur le côté.'],
'Cou':['Orienter et stabiliser la tête.','Dos','Ils restent gainés pendant les tirages.','Incline doucement la tête, sans forcer.'],
'Visage':['Expressions et mastication.','Cou','Zones voisines, sans exercice de musculation nécessaire.','Relâche la mâchoire.']
};
// matériel, exécution, erreur à éviter, muscles secondaires
const FICHES = {
'Développé couché':['Barre, banc','Descends la barre au milieu de la poitrine puis pousse.','Faire rebondir la barre','Triceps, Épaules'],
'Développé incliné haltères':['Haltères, banc incliné','Pousse les haltères au-dessus du haut de la poitrine.','Banc trop relevé','Épaules, Triceps'],
'Écarté à la poulie':['Poulies','Rapproche les mains devant toi, coudes légèrement pliés.','Plier et tendre les coudes','Épaules'],
'Rowing haltère un bras':['Haltère, banc','Dos plat, tire le coude vers la hanche.','Tourner le buste','Biceps'],
'Tirage vertical':['Poulie haute','Tire la barre vers le haut de la poitrine.','Se balancer en arrière','Biceps'],
'Rowing assis':['Poulie ou machine','Tire vers le ventre en serrant les omoplates.','Arrondir le dos','Biceps'],
'Pull-over haltère':['Haltère, banc','Descends l’haltère derrière la tête, bras presque tendus, puis remonte.','Creuser le bas du dos','Pectoraux, Triceps'],
'Développé militaire':['Barre ou haltères','Pousse au-dessus de la tête, abdos serrés.','Cambrer','Triceps'],
'Élévations latérales':['Haltères','Monte les bras sur les côtés jusqu’aux épaules.','Prendre trop lourd',''],
'Curl barre':['Barre','Coudes près du corps, monte la barre.','Donner de l’élan',''],
'Curl marteau':['Haltères','Paumes face à face, monte les haltères.','Avancer les coudes',''],
'Curl poignets':['Barre ou haltères, banc','Avant-bras posés sur le banc, paumes vers le haut, plie seulement les poignets.','Décoller les avant-bras',''],
'Extension poulie':['Poulie haute','Coudes fixes, tends les bras vers le bas.','Écarter les coudes',''],
'Dips':['Barres parallèles','Descends en contrôlant puis pousse.','Descendre malgré une gêne à l’épaule','Pectoraux, Épaules'],
'Crunch à la machine':['Machine','Enroule le buste en soufflant.','Tirer avec les bras',''],
'Reverse crunch':['Tapis','Décolle le bassin en ramenant les genoux.','Lancer les jambes',''],
'Gainage':['Tapis','Sur les avant-bras, corps aligné.','Laisser tomber le bassin','Épaules, Fessiers'],
'Bicycle crunch':['Tapis','Coude vers le genou opposé, lentement.','Tirer sur la nuque',''],
'Squat':['Barre, rack','Descends hanches en arrière, pieds à plat, puis remonte.','Genoux qui rentrent','Fessiers'],
'Presse à cuisses':['Machine','Pousse sans verrouiller les genoux.','Décoller le bassin','Fessiers'],
'Soulevé de terre roumain':['Barre ou haltères','Recule les hanches, charge près des jambes, dos plat.','Arrondir le dos','Fessiers, Dos'],
'Leg curl':['Machine','Ramène les talons vers les fesses.','Soulever le bassin',''],
'Hip thrust':['Barre, banc','Haut du dos sur le banc, monte le bassin.','Cambrer en haut','Ischio-jambiers'],
'Fentes':['Haltères','Grand pas, descends le genou arrière vers le sol.','Pas trop court','Fessiers'],
'Mollets debout':['Machine ou marche','Monte haut, descends lentement.','Rebondir','']
};
// zones : muscle, x, y, largeur, hauteur
const FACE = [['Épaules',38,52,22,20],['Épaules',100,52,22,20],['Pectoraux',61,56,18,26],['Pectoraux',81,56,18,26],['Biceps',34,74,18,34],['Biceps',108,74,18,34],['Abdominaux',64,85,32,54],['Quadriceps',55,148,23,70],['Quadriceps',82,148,23,70]];
const BACK = [['Épaules',38,52,22,20],['Épaules',100,52,22,20],['Dos',61,54,38,75],['Triceps',34,74,18,34],['Triceps',108,74,18,34],['Fessiers',56,132,48,30],['Ischio-jambiers',55,165,23,55],['Ischio-jambiers',82,165,23,55],['Mollets',57,225,19,48],['Mollets',84,225,19,48]];
let muscle = 'Pectoraux', anat = {};
const svg = (zones, label) => `<div><svg viewBox="0 0 160 290"><g fill="#dfe4f1"><circle cx="80" cy="28" r="18"/><rect x="58" y="48" width="44" height="100" rx="14"/><rect x="24" y="100" width="16" height="55" rx="8"/><rect x="120" y="100" width="16" height="55" rx="8"/><rect x="56" y="215" width="20" height="68" rx="9"/><rect x="84" y="215" width="20" height="68" rx="9"/></g>${zones.map(([m,x,y,w,h]) => `<rect data-muscle="${m}" x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${m === muscle ? '#2f5bea' : '#a9b6da'}" stroke="#fff" stroke-width="2"><title>${m}</title></rect>`).join('')}</svg><small>${label}</small></div>`;
function corps() {
  const [role, partner, why, stretch] = MUSCLES[muscle];
  const last = all().find(s => s.exercises.some(e => info(e.name)[0] === muscle && done(e).length));
  return `<h1>Corps</h1><div class="card body">${svg(FACE,'Face')}${svg(BACK,'Dos')}</div>
  <h2>${muscle}</h2>${anat.g === muscle ? `<div class="tag">Muscle touché : <b>${esc(anat.n)}</b></div>` : ''}<div class="card">${role}<br><b>Localisation :</b> ${WHERE[muscle]}<br><small>${last ? 'Travaillé le ' + fr(last.date) : 'Pas encore travaillé'}, ${weekSets()[muscle] || 0} séries sur 7 jours</small></div>
  <div class="card"><b>À associer avec : ${partner}</b><br>${why}<br><button data-muscle="${partner}">Voir ${partner}</button></div>
  ${Object.keys(EXOS).filter(n => info(n)[0] === muscle).map(n => { const f = FICHES[n]; return `<details class="card"><summary><b>${esc(n)}</b></summary>${photo(n)}${details(n)}${f ? `<p><b>Matériel :</b> ${f[0]}<br><b>Exécution :</b> ${f[1]}<br><b>À éviter :</b> ${f[2]}${f[3] ? '<br><b>Travaille aussi :</b> ' + f[3] : ''}</p>` : ''}<button data-add="${esc(n)}">Ajouter à ma séance</button></details>`; }).join('')}
  <button data-own="1">Créer mon exercice</button>
  <div class="card"><b>Étirement</b><br>${stretch}</div>`;
}
