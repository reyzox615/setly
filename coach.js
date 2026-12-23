const wanted = new Set();
function picker() {
  const groups = [...new Set(Object.values(EXOS).map(e => e[0]))].filter(g => g !== 'Autre');
  const why = [...wanted].filter(g => wanted.has(MUSCLES[g]?.[1])).map(g => `${g} et ${MUSCLES[g][1]} : ${MUSCLES[g][2]}`)[0];
  return `<div class="card"><b>Qu’est-ce que tu souhaites travailler aujourd’hui ?</b><div class="chips" style="margin-top:10px">${groups.map(g =>
    `<button data-want="${g}" style="${wanted.has(g) ? 'background:var(--blue);color:#fff' : ''}">${g}</button>`).join('')}</div>
    ${why ? `<p>${why}</p>` : ''}${wanted.size ? '<button class="primary" data-make="1">Créer ma séance</button>' : ''}</div>`;
}
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-want],[data-make]');
  if (!b) return;
  const g = b.dataset.want;
  if (g) { wanted.has(g) ? wanted.delete(g) : wanted.add(g); return render(); }
  const each = wanted.size > 2 ? 2 : 3;
  const list = [...wanted].flatMap(m => Object.keys(EXOS).filter(n => info(n)[0] === m).slice(0, each));
  create('');
  cur.name = [...wanted].join(' + '); cur.warm = '5'; cur.exercises = list.map(exercise);
  wanted.clear(); save(); render();
});
