const filters = {q:'', group:'', mat:'', level:'', gym:''};
const GYMS = ['Delacroix','Westland'];
const clean = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const english = n => EN[n] || (PHOTOS[n] ? PHOTOS[n].replace(/_/g,' ') : '');
const meta = n => META[n] || [null, info(n)[0].toLowerCase(), '', 'Intermédiaire'];
const TRACTION = `<div class="tag"><b>Guide des tractions</b><br><b>Pronation</b> (paumes vers l’avant) : accent sur le grand dorsal et le haut du dos.<br><b>Supination, ou chin-up</b> (paumes vers toi) : les biceps participent davantage.<br><b>Prise neutre</b> (paumes face à face) : souvent la plus confortable pour les épaules et les poignets.<br><b>Largeur :</b> un peu plus que les épaules ; une prise très large réduit l’amplitude.<br><b>Épaules :</b> baisse-les avant de tirer. <b>Corps :</b> abdos serrés, jambes immobiles.<br><b>Mouvement :</b> tire les coudes vers les côtes, menton au-dessus de la barre, redescends bras tendus. Souffle en montant.<br><b>Progression :</b> suspension, tractions scapulaires, machine assistée ou élastique, négatives (descente lente), tractions complètes.</div>`;
function sheet(n) {
  const [mat, main, second, level] = meta(n), f = FICHES[n], p = PLUS[n];
  const variants = Object.keys(EXOS).filter(x => x !== n && MOVES[x] && MOVES[x] === MOVES[n]);
  const others = Object.keys(EXOS).filter(x => x !== n && info(x)[0] === info(n)[0] && !variants.includes(x)).slice(0,5);
  return `${photo(n)}<p><small>${esc(english(n))}</small><br><b>Muscle principal :</b> ${main}<br><b>Secondaires :</b> ${second || 'aucun notable'}<br><b>Matériel :</b> ${f?.[0] || mat || 'à préciser'}<br><b>Niveau :</b> ${p?.[0] || level}</p>
  ${f ? `<p><b>Départ :</b> ${p?.[1] || ''}<br><b>Mouvement :</b> ${f[1]}<br><b>Respiration :</b> ${info(n)[4] ? 'calme et régulière.' : 'souffle pendant l’effort, inspire au retour.'}<br><b>À éviter :</b> ${f[2]}<br><b>À sentir :</b> ${p?.[2] || ''}</p>` : ''}
  ${/Traction|Chin|Suspension/.test(n) ? TRACTION : ''}
  <p><b>Variantes :</b> ${variants.join(', ') || 'aucune'}<br><b>Alternatives :</b> ${others.join(', ') || 'aucune'}</p><p><small>Vue dans ma salle :</small></p><div class="chips">${GYMS.map(g => `<button data-gym="${g}" data-n="${esc(n)}" class="${data.gym?.[n]?.includes(g) ? 'sel' : ''}">${g}</button>`).join('')}</div><p></p><button data-add="${esc(n)}">Ajouter à ma séance</button>`;
}
function results() {
  const q = clean(filters.q);
  const list = Object.keys(EXOS).filter(n => { const [mat, main, second, level] = meta(n), g = info(n)[0];
    return (!q || clean([n, english(n), g, main, second].join(' ')).includes(q)) && (!filters.group || g === filters.group) && (!filters.mat || mat === filters.mat) && (!filters.level || level === filters.level) && (!filters.gym || data.gym?.[n]?.includes(filters.gym));
  }).sort((a,b) => a.localeCompare(b,'fr'));
  return `<p><small>${list.length} exercices${filters.gym && !list.length ? '. Ouvre une fiche et touche le nom de la salle quand tu y vois l’équipement.' : ''}</small></p>${list.map(n => `<details class="card" data-ex="${esc(n)}"><summary><b>${esc(n)}</b><br><small>${info(n)[0]}${meta(n)[0] ? ', ' + meta(n)[0] : ''}</small></summary><div></div></details>`).join('')}`;
}
function library() {
  const select = (k, label, values) => `<select data-filter="${k}"><option value="">${label}</option>${[...new Set(values)].filter(Boolean).map(v => `<option ${filters[k] === v ? 'selected' : ''}>${v}</option>`).join('')}</select>`;
  const names = Object.keys(EXOS);
  return `<h1>Exercices</h1><div class="card"><input type="search" data-filter="q" value="${esc(filters.q)}" placeholder="Nom ou muscle"><div class="row" style="margin-top:8px">${select('group','Muscle',names.map(n => info(n)[0]))}${select('mat','Matériel',names.map(n => meta(n)[0]))}${select('level','Niveau',names.map(n => meta(n)[3]))}</div>${select('gym','Toutes les salles',GYMS)}</div><div id="results">${results()}</div>`;
}
document.addEventListener('input', ev => {
  const k = ev.target.dataset.filter;
  if (!k) return;
  filters[k] = ev.target.value; document.getElementById('results').innerHTML = results();
});
// la fiche n'est construite qu'à l'ouverture
document.addEventListener('toggle', ev => {
  const d = ev.target;
  if (d.dataset?.ex && d.open) d.lastElementChild.innerHTML = sheet(d.dataset.ex);
}, true);
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-gym]');
  if (!b) return;
  const n = b.dataset.n, have = data.gym?.[n] || [], g = b.dataset.gym;
  data.gym = {...data.gym, [n]: have.includes(g) ? have.filter(x => x !== g) : [...have, g]}; data.gymAt = Date.now();
  b.classList.toggle('sel'); save();
});
