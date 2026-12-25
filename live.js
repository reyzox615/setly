// exercices sans charge
const SANS = new Set(['Gainage','Reverse crunch','Bicycle crunch','Dips']);
const fieldsFor = name => name === 'Tapis de course' ? [['r','minutes'],['w','km'],['speed','km/h'],['incline','pente %']] : info(name)[4] === 'min' ? [['r','minutes'],['w','km']] : ASSIST.has(name) ? [['w','kg d’aide'],['r','répétitions']] : info(name)[4] ? [['r','secondes']] : SANS.has(name) ? [['r','répétitions']] : [['w','kg'],['r','répétitions']];
const inputs = (e,i,j) => fieldsFor(e.name).map(([f,l]) => `<input inputmode="decimal" data-i="${i}" data-j="${j}" data-f="${f}" value="${esc(e.sets[j][f])}" placeholder="${l}" aria-label="${l}">`).join('');
let step = 0;
function live() {
  const list = cur.exercises;
  step = Math.max(0, Math.min(step, list.length - 1));
  const e = list[step], i = step;
  if (!e) return '<h1>Séance</h1><button class="primary" data-go="list">Retour</button>';
  const fiche = FICHES[e.name], total = list.reduce((t,x) => t + x.sets.length, 0), ok = list.reduce((t,x) => t + x.sets.filter(s => s.ok).length, 0);
  return `${cur.startedAt ? `<div class="tag">Durée de la séance : <b id="clock">${clockText(elapsed(cur))}</b></div>` : ''}<small>Exercice ${i+1} sur ${list.length}, ${ok}/${total} séries validées</small><div class="bar"><i style="width:${total ? ok/total*100 : 0}%"></i></div>
  <h1>${esc(e.name)}</h1>${photo(e.name)}
  ${fiche ? `<div class="card">${fiche[1]}<br><small>Matériel : ${fiche[0]}. À éviter : ${fiche[2].toLowerCase()}.</small></div>` : ''}
  <div class="tag">${hint(e.name)}</div>
  <div class="card">${e.sets.map((s,j) => `<div class="row"><small>${j+1}</small>${inputs(e,i,j)}<button data-ok="${j}" style="${s.ok ? 'background:#1d8a55;color:#fff' : ''}">✓</button></div>`).join('')}
  <div class="chips"><button data-act="set" data-i="${i}">+ Série</button></div>${effortButtons(e,i)}</div>
  <details class="card"><summary><b>Fiche complète</b></summary>${details(e.name)}</details>
  ${alternatives(e,i)}
  <div class="row" style="margin-top:14px">${i > 0 ? '<button data-step="-1" style="flex:1">Précédent</button>' : ''}${i < list.length - 1 ? '<button data-step="1" style="flex:1">Suivant</button>' : ''}</div>
  <button class="primary" data-act="finish">Terminer la séance</button><p><button class="danger" data-cancel="1">Annuler la séance</button></p>`;
}
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-start],[data-ok],[data-step]');
  if (!b || !cur) return;
  if (b.dataset.start) { const running = active(); if (running && running !== cur) { alert('Une séance est déjà en cours : la voici.'); cur = running; } cur.startedAt ||= Date.now(); step = cur.step || 0; save(); return go('live'); }
  if (b.dataset.step) { step += +b.dataset.step; cur.step = step; save(); render(); return scrollTo(0,0); }
  const set = cur.exercises[step].sets[b.dataset.ok];
  if (!set.ok && !num(set.r)) return alert('Remplis la série avant de la valider.');
  set.ok = !set.ok;
  if (set.ok) { end = Date.now() + restSeconds()*1000; tick(); }
  save(); render();
});

const MOVES = {
'Développé couché':'poussée horizontale','Développé incliné haltères':'poussée inclinée','Écarté à la poulie':'écartement des bras',
'Rowing haltère un bras':'tirage horizontal','Rowing assis':'tirage horizontal','Tirage vertical':'tirage vertical','Pull-over haltère':'mouvement d’épaule bras tendus',
'Développé militaire':'poussée verticale','Élévations latérales':'élévation sur le côté','Curl barre':'flexion du coude','Curl marteau':'flexion du coude',
'Extension poulie':'extension du coude','Dips':'poussée vers le bas','Crunch à la machine':'enroulement du buste','Reverse crunch':'enroulement du bassin','Gainage':'maintien immobile','Bicycle crunch':'rotation du buste',
'Squat':'flexion des jambes','Presse à cuisses':'flexion des jambes','Fentes':'flexion des jambes','Soulevé de terre roumain':'bascule de hanche','Hip thrust':'extension de hanche','Leg curl':'flexion du genou'
};
function alternatives(e, i) {
  const move = MOVES[e.name], same = n => MOVES[n] && MOVES[n] === move;
  const list = Object.keys(EXOS).filter(n => n !== e.name && info(n)[0] === info(e.name)[0]).sort((a,b) => same(b) - same(a)).slice(0,6);
  return `<details class="card"><summary><b>Remplacer cet exercice</b></summary>${list.map(n => {
    const f = FICHES[n];
    const why = same(n) ? `Très proche : même mouvement (${move}).` : `Même muscle principal, mais mouvement différent${MOVES[n] ? ` : ${MOVES[n]}${move ? ' au lieu de ' + move : ''}` : ''}.`;
    return `<div class="tag"><b>${esc(n)}</b><br>${why}${f ? `<br>Matériel : ${f[0]}<br>Muscles : ${info(n)[0]}${f[3] ? ', ' + f[3] : ''}` : ''}<br><button data-alt="${esc(n)}" data-i="${i}" style="background:#fff">Choisir</button></div>`;
  }).join('') || '<p>Pas d’alternative enregistrée.</p>'}</details>`;
}
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-alt],[data-redo]');
  if (!b || !cur) return;
  if (b.dataset.alt) {
    const i = +b.dataset.i;
    if (cur.exercises[i].sets.some(s => s.r || s.w) && !confirm('Les séries déjà remplies de cet exercice seront effacées. Remplacer ?')) return;
    cur.exercises[i] = exercise(b.dataset.alt); save(); return render();
  }
  const old = cur;
  create('');
  cur.name = old.name; cur.warm = old.warm;
  cur.exercises = old.exercises.map(e => ({id:uid(), name:e.name, sets:e.sets.map(() => ({w:'', r:''}))}));
  save(); render();
});
