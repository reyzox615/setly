const KEY = 'setly-v1';
const EXOS = {
  'Pectoraux':['Développé couché','Développé incliné haltères'],
  'Dos':['Tractions','Rowing barre','Tirage vertical'],
  'Épaules':['Développé militaire','Élévations latérales'],
  'Biceps':['Curl barre','Curl marteau'],
  'Triceps':['Extension poulie','Dips'],
  'Abdominaux':['Crunch à la poulie','Relevé de jambes'],
  'Quadriceps':['Squat','Presse à cuisses'],
  'Ischio-jambiers':['Soulevé de terre roumain','Leg curl'],
  'Fessiers':['Hip thrust','Fentes'],
  'Mollets':['Mollets debout','Mollets assis']
};
const app = document.getElementById('app');
const timerBox = document.getElementById('timer');
let data = { version: 1, sessions: [] };
let locked = false;
try {
  const saved = localStorage.getItem(KEY);
  if (saved) data = JSON.parse(saved);
} catch (e) {
  locked = true;
  alert('Lecture des données impossible : rien ne sera écrasé.');
}
let page = 'home', current = null, end = 0;

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const num = v => parseFloat(String(v).replace(',', '.')) || 0;
const day = (d = new Date()) => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const alive = () => data.sessions.filter(s => !s.deletedAt).sort((a, b) => b.date.localeCompare(a.date));
const volume = list => list.reduce((t, s) => t + s.exercises.reduce((u, e) =>
  u + e.sets.reduce((v, x) => v + num(x.w) * num(x.r), 0), 0), 0);

function save() {
  if (locked) return;
  if (current) current.updatedAt = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(data)); }
  catch (e) { alert('Sauvegarde impossible : exportez vos données.'); }
}

const card = s => `<button class="session" data-open="${esc(s.id)}"><b>${esc(s.name || 'Séance')}</b>
<small>${new Date(s.date + 'T12:00').toLocaleDateString('fr-FR')}, ${s.exercises.length} exercice(s), ${num(s.duration)} min</small></button>`;

function home() {
  const monday = new Date(); monday.setHours(12, 0, 0, 0);
  monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
  const days = [...Array(7)].map((_, i) => { const d = new Date(monday); d.setDate(d.getDate() + i); return day(d); });
  const prevDate = new Date(monday); prevDate.setDate(prevDate.getDate() - 7);
  const all = alive();
  const week = all.filter(s => s.date >= days[0] && s.date <= days[6]);
  const prev = all.filter(s => s.date >= day(prevDate) && s.date < days[0]);
  return `<h1>Bonjour</h1><div class="card"><div class="week">${days.map((d, i) =>
    `<span class="${week.some(s => s.date === d) ? 'on' : ''}">${'LMMJVSD'[i]}</span>`).join('')}</div>
  <div class="stats"><div><b>${week.length}</b><small>séances</small></div>
  <div><b>${week.reduce((t, s) => t + num(s.duration), 0)}</b><small>minutes</small></div>
  <div><b>${Math.round(volume(week))}</b><small>kg soulevés</small></div></div></div>
  <div class="card">Volume la semaine dernière : <b>${Math.round(volume(prev))} kg</b></div>
  <button class="primary" data-act="new">Nouvelle séance</button>
  <h2>Dernières séances</h2>${all.slice(0, 3).map(card).join('') || '<small>Aucune séance</small>'}`;
}

function edit() {
  const s = current;
  return `<h1>Séance</h1><div class="card">
  <div class="row"><input data-f="name" value="${esc(s.name)}" placeholder="Nom (ex. Push)"></div>
  <div class="row"><input type="date" data-f="date" value="${esc(s.date)}"><input inputmode="numeric" data-f="duration" value="${esc(s.duration)}" placeholder="Durée (min)"></div></div>
  ${s.exercises.map((e, i) => `<div class="card"><div class="row"><b>${esc(e.name)}</b>
  <button data-act="up" data-i="${i}" aria-label="Monter">↑</button><button class="danger" data-act="delex" data-i="${i}" aria-label="Supprimer">✕</button></div>
  ${e.sets.map((x, j) => `<div class="row"><small>${j + 1}</small>
  <input inputmode="decimal" data-i="${i}" data-j="${j}" data-f="w" value="${esc(x.w)}" placeholder="kg">
  <input inputmode="numeric" data-i="${i}" data-j="${j}" data-f="r" value="${esc(x.r)}" placeholder="reps">
  <button data-act="delset" data-i="${i}" data-j="${j}" aria-label="Retirer la série">−</button></div>`).join('')}
  <div class="row"><button data-act="set" data-i="${i}">Ajouter une série</button><button data-act="rest">Repos 2 min</button></div></div>`).join('')}
  <div class="card"><select id="pick"><option value="">Ajouter un exercice</option>${Object.entries(EXOS).map(([g, l]) =>
    `<optgroup label="${g}">${l.map(n => `<option>${n}</option>`).join('')}</optgroup>`).join('')}
  <option value="custom">Autre exercice…</option></select></div>
  <button class="primary" data-go="list">Terminer</button><p><button class="danger" data-act="del">Supprimer la séance</button></p>`;
}

function render() {
  app.innerHTML = page === 'home' ? home() : page === 'edit' ? edit() :
    page === 'list' ? `<h1>Séances</h1><button class="primary" data-act="new">Nouvelle séance</button><h2>Historique</h2>${alive().map(card).join('') || '<small>Aucune séance</small>'}` :
    `<h1>Données</h1><div class="card"><button class="primary" data-act="export">Exporter en JSON</button>
    <h2>Importer une sauvegarde</h2><input type="file" id="file" accept=".json,application/json"></div>`;
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.go === (page === 'edit' ? 'list' : page)));
}

function go(p) { page = p; if (p !== 'edit') current = null; render(); scrollTo(0, 0); }

async function exportData() {
  const file = new File([JSON.stringify(data, null, 2)], `setly-${day()}.json`, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] }).catch(() => {});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = file.name; a.click();
}

document.addEventListener('click', ev => {
  const b = ev.target.closest('button');
  if (!b) return;
  const { go: target, open, act, i, j } = b.dataset;
  if (target) return go(target);
  if (open) { current = data.sessions.find(s => s.id === open); return go('edit'); }
  if (act === 'new') {
    current = { id: uid(), name: '', date: day(), duration: '', exercises: [], updatedAt: 0, deletedAt: null };
    data.sessions.push(current); save(); return go('edit');
  }
  if (act === 'export') return exportData();
  if (act === 'rest') { end = Date.now() + 120000; return tick(); }
  if (act === 'stop') { end = 0; return tick(); }
  if (!current) return;
  const list = current.exercises;
  if (act === 'del') {
    if (!confirm('Supprimer cette séance ?')) return;
    current.deletedAt = Date.now(); save(); return go('list');
  }
  if (act === 'up' && +i > 0) [list[i - 1], list[i]] = [list[i], list[i - 1]];
  if (act === 'delex') { if (!confirm('Supprimer cet exercice ?')) return; list.splice(i, 1); }
  if (act === 'set') list[i].sets.push({ ...(list[i].sets.at(-1) || { w: '', r: '' }) });
  if (act === 'delset') list[i].sets.splice(j, 1);
  save(); render();
});

document.addEventListener('input', ev => {
  const { f, i, j } = ev.target.dataset;
  if (!f || !current) return;
  if (f === 'date' && !ev.target.value) return;
  (j === undefined ? current : current.exercises[i].sets[j])[f] = ev.target.value;
  save();
});

document.addEventListener('change', async ev => {
  const t = ev.target;
  if (t.id === 'pick' && t.value) {
    const name = t.value === 'custom' ? (prompt('Nom de l’exercice') || '').trim() : t.value;
    if (name) current.exercises.push({ id: uid(), name, sets: [{ w: '', r: '' }] });
    save(); render();
  }
  if (t.id === 'file' && t.files[0]) {
    try {
      const incoming = JSON.parse(await t.files[0].text()).sessions;
      if (!incoming.every(s => s.id && typeof s.date === 'string' && s.exercises.every(e => Array.isArray(e.sets)))) throw 0;
      for (const s of incoming) {
        const k = data.sessions.findIndex(x => x.id === s.id);
        if (k < 0) data.sessions.push(s);
        else if (s.updatedAt > data.sessions[k].updatedAt) data.sessions[k] = s;
      }
      save(); alert('Import terminé.'); go('home');
    } catch (e) { alert('Ce fichier n’est pas une sauvegarde SETLY.'); }
  }
});

function tick() {
  const left = Math.ceil((end - Date.now()) / 1000);
  timerBox.hidden = !end;
  if (!end) return;
  if (left <= 0) navigator.vibrate?.(300);
  timerBox.innerHTML = `<b>${left > 0 ? Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0') : 'Repos terminé'}</b><button data-act="stop">Fermer</button>`;
  if (left <= 0) end = 0;
}
// Le bouton n'est redessiné qu'une fois par seconde
setInterval(() => end && tick(), 1000);

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
render();
