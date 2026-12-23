PHOTOS['Curl poignets'] = 'Palms-Up_Barbell_Wrist_Curl_Over_A_Bench';
// difficulté, position de départ, ce que tu dois sentir
const PLUS = {
'Développé couché':['Intermédiaire','Allongé, pieds au sol, omoplates serrées.','Le milieu de la poitrine qui pousse.'],
'Développé incliné haltères':['Intermédiaire','Banc à environ 30°, haltères aux épaules.','Le haut de la poitrine.'],
'Écarté à la poulie':['Débutant','Un pied devant, bras ouverts, coudes souples.','La poitrine qui se resserre.'],
'Rowing haltère un bras':['Débutant','Une main et un genou sur le banc.','Le côté du dos, pas seulement le bras.'],
'Tirage vertical':['Débutant','Assis, cuisses calées, bras tendus.','Les côtés du dos.'],
'Rowing assis':['Débutant','Assis, buste droit, genoux souples.','Le milieu du dos.'],
'Pull-over haltère':['Intermédiaire','Allongé, haltère au-dessus de la poitrine.','L’étirement du dos et de la poitrine.'],
'Développé militaire':['Intermédiaire','Barre à hauteur des épaules, abdos serrés.','Les épaules.'],
'Élévations latérales':['Débutant','Debout, haltères le long du corps.','Le côté de l’épaule.'],
'Curl barre':['Débutant','Debout, bras tendus, paumes vers l’avant.','L’avant du bras.'],
'Curl marteau':['Débutant','Debout, paumes face à face.','Le bras et l’avant-bras.'],
'Curl poignets':['Débutant','Avant-bras sur le banc, poignets dans le vide.','L’intérieur de l’avant-bras.'],
'Extension poulie':['Débutant','Coudes collés au corps, mains sur la barre.','L’arrière du bras.'],
'Dips':['Avancé','Bras tendus sur les barres, épaules basses.','L’arrière du bras et le bas de la poitrine.'],
'Crunch à la machine':['Débutant','Assis, dos et pieds calés.','Les abdos qui enroulent le buste.'],
'Reverse crunch':['Débutant','Sur le dos, genoux pliés.','Le bas du ventre.'],
'Gainage':['Débutant','Coudes sous les épaules.','Tout le tronc qui reste ferme.'],
'Bicycle crunch':['Intermédiaire','Sur le dos, mains aux tempes, genoux levés.','Les côtés du ventre.'],
'Squat':['Intermédiaire','Barre sur le haut du dos, pieds largeur d’épaules.','Les cuisses et les fessiers.'],
'Presse à cuisses':['Débutant','Dos calé, pieds à plat sur le plateau.','L’avant des cuisses.'],
'Soulevé de terre roumain':['Intermédiaire','Debout, charge devant les cuisses.','L’arrière des cuisses qui s’étire.'],
'Leg curl':['Débutant','Boudins juste au-dessus des talons.','L’arrière des cuisses.'],
'Hip thrust':['Intermédiaire','Haut du dos sur le banc, barre sur les hanches.','Les fessiers.'],
'Fentes':['Débutant','Debout, haltères le long du corps.','La cuisse avant et le fessier.'],
'Mollets debout':['Débutant','Avant des pieds sur la marche.','Les mollets qui s’étirent puis se contractent.']
};
const details = n => PLUS[n] ? `<p><b>Niveau :</b> ${PLUS[n][0]}<br><b>Départ :</b> ${PLUS[n][1]}<br><b>Respiration :</b> ${n === 'Gainage' ? 'calme et régulière, sans bloquer.' : 'souffle pendant l’effort, inspire au retour.'}<br><b>À sentir :</b> ${PLUS[n][2]}</p>` : '';
const WHERE = {'Pectoraux':'Avant de la poitrine','Dos':'Arrière du tronc','Épaules':'Haut du bras, autour de l’épaule','Biceps':'Avant du bras','Triceps':'Arrière du bras','Avant-bras':'Entre le coude et le poignet','Abdominaux':'Avant et côtés du ventre','Quadriceps':'Avant de la cuisse','Ischio-jambiers':'Arrière de la cuisse','Fessiers':'Arrière du bassin','Mollets':'Arrière de la jambe','Jambe (avant et côté)':'Avant et extérieur, sous le genou','Pieds':'Pieds','Mains':'Mains','Adducteurs':'Intérieur de la cuisse','Hanche':'Autour de la hanche','Thorax':'Côtes et dessous de l’omoplate','Cou':'Cou','Visage':'Visage et crâne'};

const EFFORTS = ['Facile','Correct','Dur'];
const effortButtons = (e,i) => `<p><small>Ressenti</small></p><div class="chips">${EFFORTS.map(f => `<button data-effort="${f}" data-i="${i}" style="${e.effort === f ? 'background:var(--blue);color:#fff' : ''}">${f}</button>`).join('')}</div>`;

function calendar() {
  const now = new Date(), y = now.getFullYear(), m = now.getMonth();
  const trained = new Set(all().filter(s => s.exercises.some(e => done(e).length)).map(s => s.date));
  const cells = Array((new Date(y,m,1).getDay()+6)%7).fill('<span></span>');
  for (let d = 1; d <= new Date(y,m+1,0).getDate(); d++) cells.push(`<span style="padding:6px 0;border-radius:9px;${trained.has(day(new Date(y,m,d,12))) ? 'background:var(--blue);color:#fff' : 'background:var(--bg)'}">${d}</span>`);
  const last = all().filter(s => volume([s])).slice(0,6).reverse(), max = Math.max(...last.map(s => volume([s])));
  return `<h2>${now.toLocaleDateString('fr-FR',{month:'long',year:'numeric'})}</h2><div class="card" style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center">${cells.join('')}</div>
  ${last.length ? `<h2>Volume par séance</h2><div class="card">${last.map(s => `<div class="row"><b>${fr(s.date)}, ${esc(s.name || 'Séance')}</b><small>${Math.round(volume([s]))} kg</small></div><div class="bar"><i style="width:${volume([s])/max*100}%"></i></div>`).join('')}</div>` : ''}`;
}
function performances() {
  const names = [...new Set(all().flatMap(s => s.exercises.filter(e => done(e).length).map(e => e.name)))];
  return names.length ? `<h2>Performances par exercice</h2>${names.map(n => `<details class="card"><summary><b>${esc(n)}</b></summary>${all().flatMap(s => s.exercises.filter(e => e.name === n && done(e).length).map(e =>
    `<p><small>${fr(s.date)}${e.effort ? ', ' + e.effort.toLowerCase() : ''}</small><br>${done(e).map(x => (num(x.w) && !SANS.has(n) ? num(x.w) + ' kg × ' : '') + num(x.r) + (info(n)[4] ? ' s' : '')).join(', ')}</p>`)).join('')}</details>`).join('')}` : '';
}
const PROFILE = [['name','Prénom'],['goal','Objectif'],['level','Niveau'],['days','Séances par semaine']];
const profile = () => `<div class="card">${PROFILE.map(([k,l]) => `<div class="row"><label>${l}<input data-profile="${k}" value="${esc(data.profile?.[k])}"></label></div>`).join('')}</div>`;

document.addEventListener('input', ev => {
  const k = ev.target.dataset.profile;
  if (!k) return;
  data.profile = {...data.profile, [k]:ev.target.value, updatedAt:Date.now()}; save();
});
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-effort]');
  if (!b || !cur) return;
  cur.exercises[b.dataset.i].effort = b.dataset.effort; save(); render();
});
