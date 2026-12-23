// exercices sans charge
const SANS = new Set(['Gainage','Reverse crunch','Bicycle crunch','Dips']);
const fieldsFor = name => info(name)[4] ? [['r','secondes']] : SANS.has(name) ? [['r','répétitions']] : [['w','kg'],['r','répétitions']];
const inputs = (e,i,j) => fieldsFor(e.name).map(([f,l]) => `<input inputmode="decimal" data-i="${i}" data-j="${j}" data-f="${f}" value="${esc(e.sets[j][f])}" placeholder="${l}" aria-label="${l}">`).join('');
let step = 0;
function live() {
  const list = cur.exercises;
  step = Math.max(0, Math.min(step, list.length - 1));
  const e = list[step], i = step;
  if (!e) return '<h1>Séance</h1><button class="primary" data-go="list">Retour</button>';
  const fiche = FICHES[e.name], total = list.reduce((t,x) => t + x.sets.length, 0), ok = list.reduce((t,x) => t + x.sets.filter(s => s.ok).length, 0);
  return `<small>Exercice ${i+1} sur ${list.length}, ${ok}/${total} séries validées</small><div class="bar"><i style="width:${total ? ok/total*100 : 0}%"></i></div>
  <h1>${esc(e.name)}</h1>${photo(e.name)}
  ${fiche ? `<div class="card">${fiche[1]}<br><small>Matériel : ${fiche[0]}. À éviter : ${fiche[2].toLowerCase()}.</small></div>` : ''}
  <div class="tag">${hint(e.name)}</div>
  <div class="card">${e.sets.map((s,j) => `<div class="row"><small>${j+1}</small>${inputs(e,i,j)}<button data-ok="${j}" style="${s.ok ? 'background:#1d8a55;color:#fff' : ''}">✓</button></div>`).join('')}
  <div class="chips"><button data-act="set" data-i="${i}">+ Série</button></div></div>
  <select data-swap="${i}"><option value="">Remplacer cet exercice…</option>${Object.keys(EXOS).filter(n => n !== e.name && info(n)[0] === info(e.name)[0]).map(n => `<option>${esc(n)}</option>`).join('')}</select>
  <div class="row" style="margin-top:14px"><button data-step="-1" style="flex:1">Précédent</button><button data-step="1" style="flex:1">Suivant</button></div>
  <button class="primary" data-act="finish">Terminer la séance</button>`;
}
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-start],[data-ok],[data-step]');
  if (!b || !cur) return;
  if (b.dataset.start) { cur.startedAt ||= Date.now(); step = 0; save(); return go('live'); }
  if (b.dataset.step) { step += +b.dataset.step; render(); return scrollTo(0,0); }
  const set = cur.exercises[step].sets[b.dataset.ok];
  if (!set.ok && !num(set.r)) return alert('Remplis la série avant de la valider.');
  set.ok = !set.ok;
  if (set.ok) { end = Date.now() + 90000; tick(); }
  save(); render();
});
