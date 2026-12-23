const KEY = 'setly-v2';
// nom : [groupe, séries, min, max, unité]
const EXOS = {
'Développé couché':['Pectoraux',3,8,12],'Développé incliné haltères':['Pectoraux',3,8,12],'Écarté à la poulie':['Pectoraux',3,10,15],
'Rowing haltère un bras':['Dos',3,8,12],'Tirage vertical':['Dos',3,8,12],'Rowing assis':['Dos',3,8,12],'Pull-over haltère':['Dos',3,10,15],
'Développé militaire':['Épaules',3,8,12],'Élévations latérales':['Épaules',3,12,15],
'Curl barre':['Biceps',3,8,15],'Curl marteau':['Biceps',3,10,12],
'Curl poignets':['Avant-bras',3,12,20],
'Extension poulie':['Triceps',3,10,15],'Dips':['Triceps',3,6,12],
'Crunch à la machine':['Abdominaux',3,10,15],'Reverse crunch':['Abdominaux',3,10,15],'Gainage':['Abdominaux',3,30,60,'secondes'],'Bicycle crunch':['Abdominaux',3,15,20],
'Squat':['Quadriceps',3,8,12],'Presse à cuisses':['Quadriceps',3,10,15],
'Soulevé de terre roumain':['Ischio-jambiers',3,8,12],'Leg curl':['Ischio-jambiers',3,10,15],
'Hip thrust':['Fessiers',3,8,12],'Fentes':['Fessiers',3,10,12],'Mollets debout':['Mollets',3,10,15]
};
const PLANS = {
'Abdos + Dos':['Crunch à la machine','Reverse crunch','Gainage','Bicycle crunch','Rowing haltère un bras','Pull-over haltère'],
'Pectoraux + Triceps':['Développé couché','Développé incliné haltères','Écarté à la poulie','Extension poulie','Dips'],
'Dos + Biceps':['Tirage vertical','Rowing assis','Rowing haltère un bras','Curl barre','Curl marteau'],
'Jambes + Fessiers':['Squat','Soulevé de terre roumain','Hip thrust','Leg curl','Mollets debout'],
'Épaules + Abdos':['Développé militaire','Élévations latérales','Crunch à la machine','Gainage']
};
const app = document.getElementById('app'), timerBox = document.getElementById('timer');
let data = {version:2, sessions:[]}, locked = false, page = 'home', cur = null, end = 0, chosen = '';
try { data = JSON.parse(localStorage.getItem(KEY)) || data; }
catch (e) { locked = true; alert('Lecture impossible : rien ne sera écrasé.'); }
Object.assign(EXOS, data.custom);

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const num = v => parseFloat(String(v ?? '').replace(',','.')) || 0;
const day = (d = new Date()) => new Date(d - d.getTimezoneOffset()*60000).toISOString().slice(0,10);
const fr = d => new Date(d + 'T12:00').toLocaleDateString('fr-FR', {day:'numeric', month:'short'});
const all = () => data.sessions.filter(s => !s.deletedAt).sort((a,b) => b.date.localeCompare(a.date));
const done = e => e.sets.filter(x => num(x.r) > 0);
const info = n => EXOS[n] || ['Autre',3,8,12];
const volume = l => l.reduce((t,s) => t + s.exercises.reduce((u,e) => u + (info(e.name)[4] ? 0 : done(e).reduce((v,x) => v + num(x.w)*num(x.r), 0)), 0), 0);
function weekSets() {
  const since = day(new Date(Date.now() - 6*864e5)), out = {};
  all().filter(s => s.date >= since).forEach(s => s.exercises.forEach(e => { const g = info(e.name)[0]; out[g] = (out[g] || 0) + done(e).length; }));
  return out;
}
function save() {
  if (locked) return;
  if (cur) cur.updatedAt = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { alert('Sauvegarde impossible.'); }
  planSync();
}
function hint(name) {
  const [, , min, max, unit] = info(name);
  const last = all().filter(s => s.id !== cur.id && s.date <= cur.date).flatMap(s => s.exercises).find(e => e.name === name && done(e).length);
  const range = `${min} à ${max} ${unit || 'reps'}`;
  if (!last) return `Objectif : ${range}`;
  const sets = done(last), w = Math.max(...sets.map(x => num(x.w))), top = sets.length >= info(name)[1] && sets.every(x => num(x.r) >= max);
  const next = top && last.effort === 'Dur' ? 'garde la même charge, la dernière fois était dure' : top ? (w ? `essaie ${w + 2.5} kg` : 'essaie une variante plus difficile') : (w ? `garde ${w} kg et vise plus de ${unit || 'reps'}` : `vise plus de ${unit || 'reps'}`);
  return `Dernière fois : ${sets.map(x => (num(x.w) ? num(x.w) + ' kg × ' : '') + num(x.r)).join(', ')}<br><b>Aujourd’hui : ${next}</b> (${range})`;
}
const exercise = name => ({id:uid(), name, sets:Array.from({length:info(name)[1]}, () => ({w:'', r:''}))});
function create(plan) {
  cur = {id:uid(), name:plan || '', date:day(), duration:'', warm:'', cardio:'', speed:'', incline:'', exercises:(PLANS[plan] || []).map(exercise), updatedAt:0, deletedAt:null};
  data.sessions.push(cur); save(); go('edit');
}
const card = s => `<button class="item" data-open="${esc(s.id)}">${esc(s.name || 'Séance')}<small>${ended(s) ? '' : 'En cours, '}${fr(s.date)}, ${s.exercises.length} exercices, ${s.exercises.reduce((t,e) => t + done(e).length, 0)} séries</small></button>`;
const planButtons = () => `<div class="chips">${Object.keys(PLANS).map(p => `<button data-plan="${p}">${p}</button>`).join('')}</div>`;
const field = (f, label) => `<label>${label}<input data-f="${f}" inputmode="decimal" value="${esc(cur[f])}"></label>`;

function home() {
  const since = day(new Date(Date.now() - 6*864e5)), week = all().filter(s => s.date >= since), sets = weekSets();
  const score = p => PLANS[p].reduce((t,n) => t + (sets[info(n)[0]] || 0), 0) / PLANS[p].length;
  const last = all().find(s => s.exercises.some(e => done(e).length));
  const best = last && Object.keys(PLANS).filter(p => p !== last.name).sort((a,b) => score(a) - score(b))[0];
  return `<h1>Bonjour${data.profile?.name ? ' ' + esc(data.profile.name) : ''}</h1>${picker()}<div class="hero"><div><b>${week.length}</b><small>séances sur 7 jours</small></div>
  <div><b>${week.reduce((t,s) => t + num(s.duration), 0)}</b><small>minutes</small></div><div><b>${Math.round(volume(week))}</b><small>kg soulevés</small></div></div>
  ${best ? `<h2>Conseillé pour ta prochaine séance</h2><button class="item" data-plan="${best}">${best}<small>Les muscles les moins travaillés sur 7 jours</small></button>` : ''}
  <h2>Choisir ma séance</h2>${planButtons()}<button class="primary" data-act="new">Séance libre</button>
  <h2>Dernières séances</h2>${all().slice(0,3).map(card).join('') || '<small>Aucune séance</small>'}`;
}
function edit() {
  return `<h1>Séance</h1>${cur.exercises.length ? '<button class="primary" data-start="1" style="margin:0 0 12px">Démarrer la séance</button>' : ''}<div class="card"><div class="row"><input data-f="name" value="${esc(cur.name)}" placeholder="Nom"><input type="date" data-f="date" value="${esc(cur.date)}"></div>
  <div class="row">${field('duration','Durée totale (min)')}${field('warm','Échauffement (min)')}</div></div>
  ${cur.exercises.map((e,i) => `<div class="card"><div class="row"><b>${esc(e.name)}<br><small>${info(e.name)[0]}</small></b><button class="danger" data-act="delex" data-i="${i}">✕</button></div>
  ${photo(e.name)}<div class="tag">${hint(e.name)}</div>${FICHES[e.name] ? `<p><small>${FICHES[e.name][1]}</small></p>` : ''}${alternatives(e,i)}
  ${e.sets.map((x,j) => `<div class="row"><small>${j+1}</small>${inputs(e,i,j)}<button data-act="delset" data-i="${i}" data-j="${j}">−</button></div>`).join('')}
  <div class="chips"><button data-act="set" data-i="${i}">+ Série</button><button data-rest="60">Repos 1 min</button><button data-rest="120">2 min</button><button data-rest="180">3 min</button></div></div>`).join('')}
  <div class="card"><select id="pick"><option value="">Ajouter un exercice</option>${Object.keys(EXOS).map(n => `<option value="${n}">${info(n)[0]} : ${n}</option>`).join('')}</select></div>
  <div class="card"><b>Retour au calme sur tapis</b><div class="row">${field('cardio','Minutes')}${field('speed','km/h')}${field('incline','Pente %')}</div></div>
  <button class="primary" data-act="finish">Terminer</button><p><button class="danger" data-act="del">Supprimer la séance</button></p>`;
}
const ended = s => s.finished ?? s.exercises.some(e => done(e).length);
function view() {
  const s = cur, list = all(), older = list.slice(list.findIndex(x => x.id === s.id) + 1);
  const top = e => Math.max(0, ...done(e).map(x => num(x.w))), reps = e => done(e).reduce((t,x) => t + num(x.r), 0);
  const rows = s.exercises.map(e => {
    const [, n, min, max, unit] = info(e.name), u = unit || 'reps', sets = done(e);
    if (!sets.length) return `<div class="card"><b>${esc(e.name)}</b><br><small>Non rempli</small></div>`;
    const old = older.flatMap(x => x.exercises).find(x => x.name === e.name && done(x).length);
    let trend = 'Première fois : ta référence';
    if (old) { const dw = top(e) - top(old), dr = reps(e) - reps(old);
      trend = dw > 0 ? `Progrès : +${dw} kg` : dw < 0 ? `Charge en baisse : ${dw} kg` : dr > 0 ? `Progrès : +${dr} ${u}` : dr < 0 ? `En baisse : ${dr} ${u}` : 'Stable'; }
    const next = e.effort === 'Dur' && sets.every(x => num(x.r) >= max) ? 'garde la même charge et consolide ta technique' : sets.length >= n && sets.every(x => num(x.r) >= max) ? (top(e) ? `monte à ${top(e) + 2.5} kg` : 'choisis une variante plus difficile')
      : sets.some(x => num(x.r) < min) ? `vise au moins ${min} ${u} par série (allège si besoin)` : sets.length < n ? `fais ${n} séries` : `ajoute des ${u}, jusqu’à ${max}`;
    return `<div class="card"><b>${esc(e.name)}</b><br>${sets.map(x => (num(x.w) && !SANS.has(e.name) ? num(x.w) + ' kg × ' : '') + num(x.r) + (unit ? ' s' : '')).join(', ')}<br><small>${trend}</small><div class="tag">La prochaine fois : ${next}</div></div>`;
  }).join('');
  const groups = {}; s.exercises.forEach(e => { if (done(e).length) groups[info(e.name)[0]] = (groups[info(e.name)[0]] || 0) + done(e).length; });
  const week = weekSets(), missing = Object.keys(MUSCLES).filter(g => !week[g] && Object.values(EXOS).some(e => e[0] === g));
  const extra = [['warm','Échauffement',' min'],['cardio','Tapis',' min'],['speed','Vitesse',' km/h'],['incline','Pente',' %']].filter(([f]) => s[f]).map(([f,l,u]) => `${l} : ${esc(s[f])}${u}`).join('<br>');
  return `<h1>${esc(s.name || 'Séance')}</h1><div class="hero"><div><b>${s.exercises.reduce((t,e) => t + done(e).length, 0)}</b><small>séries</small></div><div><b>${num(s.duration) || '?'}</b><small>minutes</small></div><div><b>${Math.round(volume([s]))}</b><small>kg soulevés</small></div></div>
  <h2>Bilan</h2><div class="card"><b>Muscles travaillés</b><br>${Object.entries(groups).map(([g,n]) => `${g} : ${n} séries`).join('<br>') || 'Aucune série remplie'}${extra ? '<br><br>' + extra : ''}</div>
  <div class="card"><b>Pas travaillés sur les 7 derniers jours</b><br>${missing.join(', ') || 'Aucun'}</div>${rows}
  <button class="primary" data-redo="1">Refaire cette séance</button><button data-act="modify" style="width:100%;margin-top:8px">Modifier</button>`;
}
function stats() {
  const sets = weekSets(), names = [...new Set(all().flatMap(s => s.exercises.filter(e => done(e).some(x => num(x.w))).map(e => e.name)))];
  if (!names.includes(chosen)) chosen = names[0] || '';
  const points = all().reverse().map(s => ({d:s.date, w:Math.max(0, ...s.exercises.filter(e => e.name === chosen).flatMap(done).map(x => num(x.w)))})).filter(p => p.w);
  const max = Math.max(...points.map(p => p.w)), min = Math.min(...points.map(p => p.w));
  const xy = points.map((p,i) => [points.length > 1 ? 20 + i*280/(points.length-1) : 160, max > min ? 110 - (p.w-min)*80/(max-min) : 70]);
  return `<h1>Progression</h1>${calendar()}${chosen ? `<div class="card"><select id="chart">${names.map(n => `<option ${n === chosen ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
  <svg viewBox="0 0 320 140"><polyline fill="none" stroke="#2f5bea" stroke-width="3" points="${xy.join(' ')}"/>${xy.map(([x,y],i) => `<circle cx="${x}" cy="${y}" r="5" fill="#2f5bea"/><text x="${x}" y="${y-10}" text-anchor="middle" font-size="11">${points[i].w}</text>`).join('')}
  <text x="10" y="135" font-size="11">${fr(points[0].d)}</text><text x="310" y="135" font-size="11" text-anchor="end">${fr(points.at(-1).d)}</text></svg>
  <b>Record : ${max} kg</b></div>` : '<div class="card"><small>Aucune charge enregistrée</small></div>'}
  <h2>Séries sur 7 jours (repère : 10)</h2><div class="card">${[...new Set(Object.values(EXOS).map(e => e[0]))].map(g => `<div class="row"><b>${g}</b><small>${sets[g] || 0}</small></div><div class="bar"><i style="width:${Math.min(100,(sets[g] || 0)*10)}%"></i></div>`).join('')}</div>${performances()}`;
}
function render() {
  app.innerHTML = page === 'home' ? home() : page === 'edit' ? edit() : page === 'stats' ? stats() : page === 'body' ? corps() : page === 'view' ? view() : page === 'live' ? live() :
    page === 'list' ? `<h1>Historique</h1>${planButtons()}<button class="primary" data-act="new">Séance libre</button><h2>Séances</h2>${all().map(card).join('') || '<small>Aucune séance</small>'}` :
    `<h1>Profil</h1>${profile()}<div class="card"><button class="primary" data-act="export">Exporter en JSON</button><h2>Importer</h2><input type="file" id="file" accept=".json,application/json"></div>${syncPanel()}`;
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.go === (['edit','view','live'].includes(page) ? 'list' : page)));
}
function go(p) { page = p; if (!['edit','view','live'].includes(p)) cur = null; render(); scrollTo(0,0); }

document.addEventListener('click', async ev => {
  const zone = ev.target.closest('[data-muscle]');
  if (zone) { muscle = zone.dataset.muscle; return render(); }
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.own) {
    const name = (prompt('Nom de l’exercice') || '').replace(/["<>&]/g,'').trim();
    if (name && !EXOS[name]) { data.custom = {...data.custom, [name]:[muscle,3,8,12]}; EXOS[name] = data.custom[name]; save(); render(); }
    return;
  }
  if (b.dataset.add) {
    const s = all().find(x => x.date === day());
    if (s) { cur = s; go('edit'); } else create('');
    cur.finished = false; cur.exercises.push(exercise(b.dataset.add)); save(); return render();
  }
  const {go:to, open, plan, rest, act, i, j} = b.dataset;
  if (to) return go(to);
  if (open) { cur = data.sessions.find(s => s.id === open); return go(ended(cur) ? 'view' : 'edit'); }
  if (plan) return create(plan);
  if (rest) { end = Date.now() + rest*1000; return tick(); }
  if (act === 'stop') { end = 0; timerBox.hidden = true; return; }
  if (act === 'new') return create('');
  if (act === 'export') {
    const file = new File([JSON.stringify(data)], `setly-${day()}.json`, {type:'application/json'});
    const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.append(a); a.click(); a.remove(); };
    // le partage n'est utilisé que sur iPhone, avec repli sur le téléchargement
    if (/iPhone|iPad/.test(navigator.userAgent) && navigator.canShare?.({files:[file]})) return navigator.share({files:[file]}).catch(e => { if (e.name !== 'AbortError') download(); });
    return download();
  }
  if (!cur) return;
  if (act === 'finish') { cur.finished = true; const min = Math.round((Date.now() - cur.startedAt)/60000); if (!cur.duration && min > 0 && min < 300) cur.duration = String(min); save(); return go('view'); }
  if (act === 'modify') { cur.finished = false; save(); return go('edit'); }
  if (act === 'del') { if (confirm('Supprimer cette séance ?')) { cur.deletedAt = Date.now(); save(); go('list'); } return; }
  if (act === 'delex') { if (!confirm('Supprimer cet exercice ?')) return; cur.exercises.splice(i,1); }
  if (act === 'set') cur.exercises[i].sets.push({w:'', r:''});
  if (act === 'delset') cur.exercises[i].sets.splice(j,1);
  save(); render();
});
document.addEventListener('input', ev => {
  const {f, i, j} = ev.target.dataset;
  if (!f || !cur || (f === 'date' && !ev.target.value)) return;
  (j === undefined ? cur : cur.exercises[i].sets[j])[f] = ev.target.value; save();
});
document.addEventListener('change', async ev => {
  const t = ev.target;
  if (t.dataset.swap && t.value) { cur.exercises[t.dataset.swap] = exercise(t.value); save(); render(); }
  if (t.id === 'chart') { chosen = t.value; render(); }
  if (t.id === 'pick' && t.value) {
    const name = t.value === 'custom' ? (prompt('Nom de l’exercice') || '').trim() : t.value;
    if (name) cur.exercises.push(exercise(name));
    save(); render();
  }
  if (t.id === 'file' && t.files[0]) {
    try {
      const json = JSON.parse(await t.files[0].text()), list = json.sessions;
      data.custom = {...data.custom, ...json.custom}; Object.assign(EXOS, data.custom);
      if (!list.every(s => s.id && typeof s.date === 'string' && s.exercises.every(e => Array.isArray(e.sets)))) throw 0;
      list.forEach(s => { const k = data.sessions.findIndex(x => x.id === s.id); if (k < 0) data.sessions.push(s); else data.sessions[k] = s; });
      save(); go('home');
    } catch (e) { alert('Fichier non reconnu.'); }
  }
});
function tick() {
  if (!end) return;
  const left = Math.ceil((end - Date.now())/1000);
  timerBox.hidden = false;
  timerBox.innerHTML = `<b>${left > 0 ? Math.floor(left/60) + ':' + String(left%60).padStart(2,'0') : 'Repos terminé'}</b><button data-act="stop">Fermer</button>`;
  if (left <= 0) end = 0;
}
setInterval(tick, 1000);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
render();
