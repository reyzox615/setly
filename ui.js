const PARTS = {'Haut du corps':['Pectoraux','Dos','Épaules','Biceps','Triceps','Avant-bras'],'Centre':['Abdominaux'],'Bas du corps':['Quadriceps','Ischio-jambiers','Fessiers','Mollets'],'Endurance':['Cardio']};
PLANS['Corps entier'] = ['Développé couché','Tirage vertical','Squat','Soulevé de terre roumain','Développé militaire','Gainage'];
const worked = () => all().filter(s => ended(s) && s.exercises.some(e => done(e).length));
function home() {
  const monday = new Date(); monday.setDate(monday.getDate() - (monday.getDay()+6)%7);
  const list = worked(), week = list.filter(s => s.date >= day(monday) && s.date <= day()).length, goal = +data.profile?.days || 3;
  const sets = weekSets(), score = p => PLANS[p].reduce((t,n) => t + (sets[info(n)[0]] || 0), 0) / PLANS[p].length;
  const best = goal <= 2 ? 'Corps entier' : Object.keys(PLANS).filter(p => p !== list[0]?.name && p !== 'Corps entier').sort((a,b) => score(a) - score(b))[0];
  const run = active();
  return `<h1 id="hello">Bonjour${data.profile?.name ? ' ' + esc(data.profile.name) : ''}</h1>
  ${run ? '<button class="primary" data-resume="1" style="margin:0 0 14px">Reprendre la séance en cours</button>' : ''}<div class="hero soft"><small>Cette semaine</small><b>${week} sur ${goal} séances</b><div class="bar"><i style="width:${Math.min(100, week/goal*100)}%"></i></div></div>
  <button class="item" data-plan="${best}"><small>Proposée pour toi</small>${best}<small>${goal <= 2 ? 'Avec 2 séances, chacune couvre tout le corps' : 'Muscles les moins travaillés récemment'}</small></button>
  <button class="primary" data-go="pick">Choisir mes muscles</button>
  ${list[0] ? `<h2>Dernière séance</h2>${card(list[0])}` : ''}`;
}
function pick() {
  return `<h1>Ta séance</h1><button data-go="lib" style="width:100%">Bibliothèque d’exercices</button>${Object.entries(PARTS).map(([title,l]) => `<h2>${title}</h2><div class="chips">${l.map(g => `<button data-want="${g}" class="${wanted.has(g) ? 'sel' : ''}">${g}</button>`).join('')}</div>`).join('')}
  ${picker()}<h2>Séances prêtes</h2>${planButtons()}<button data-act="new" style="margin-top:12px">Séance vide</button>`;
}
const CHOICES = {
  goal:['Objectif',{'Prendre du muscle':'8 à 12 répétitions, 90 s de repos.','Gagner en force':'3 à 6 répétitions lourdes sur les gros mouvements, 3 min de repos.','Endurance musculaire':'15 à 20 répétitions, 45 s de repos.'}],
  level:['Niveau',{'Débutant':'Moins de 6 mois de pratique : 2 séries par exercice.','Intermédiaire':'Pratique régulière : 3 séries par exercice.','Avancé':'Plusieurs années : 4 séries par exercice.'}],
  days:['Séances par semaine',{'2':'Propose le corps entier.','3':'Alterne les groupes musculaires.','4':'Alterne les groupes musculaires, avec plus de volume sur la semaine.'}]
};
const DEFAULTS = {goal:'Prendre du muscle', level:'Intermédiaire', days:'3'};
const choice = k => CHOICES[k][1][data.profile?.[k]] ? data.profile[k] : DEFAULTS[k];
const profile = () => `<div class="card"><label>Prénom<input data-profile="name" value="${esc(data.profile?.name)}"></label></div>${Object.entries(CHOICES).map(([k,[label,opts]]) =>
  `<div class="card"><label>${label}<select data-choice="${k}">${Object.keys(opts).map(o => `<option ${choice(k) === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label><small>${opts[choice(k)]}</small></div>`).join('')}`;
const restSeconds = () => ({'Gagner en force':180,'Endurance musculaire':45})[choice('goal')] || 90;
const cleaner = () => `<details class="card"><summary><b>Supprimer des séances de test</b></summary>${all().map(s => `<label class="row"><input type="checkbox" value="${esc(s.id)}" style="width:auto"> ${fr(s.date)}, ${esc(s.name || 'Séance')}</label>`).join('')}<button class="danger" data-clean="1">Supprimer la sélection</button></details>`;

const TABS = ['home','list','body','stats','data'];
function go(p) {
  const from = TABS.indexOf(page), to = TABS.indexOf(p);
  page = p; if (!['edit','view','live'].includes(p)) cur = null;
  const show = () => { render(); scrollTo(0,0); };
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches || from === to) return show();
  document.documentElement.dataset.dir = (to < 0 ? 9 : to) > (from < 0 ? 9 : from) ? 'next' : 'back';
  document.startViewTransition(show);
}
document.addEventListener('change', ev => {
  const k = ev.target.dataset.choice;
  if (!k) return;
  data.profile = {...data.profile, [k]:ev.target.value, updatedAt:Date.now()}; save(); render();
});
document.addEventListener('click', ev => {
  if (!ev.target.closest('[data-clean]')) return;
  const ids = [...document.querySelectorAll('input[type=checkbox]:checked')].map(x => x.value);
  if (!ids.length || !confirm(`Supprimer ${ids.length} séance(s) ?`)) return;
  data.sessions.filter(s => ids.includes(s.id)).forEach(s => s.deletedAt = s.updatedAt = Date.now());
  save(); render();
});
render();
// introduction : le message de bienvenue rejoint sa place sur l'accueil
const splash = document.getElementById('splash');
document.documentElement.classList.add('intro');
setTimeout(() => {
  const a = document.getElementById('greet'), b = document.getElementById('hello');
  if (a && b) { const x = a.getBoundingClientRect(), y = b.getBoundingClientRect();
    a.animate([{}, {transform:`translate(${y.left-x.left}px,${y.top-x.top}px)`}], {duration:450, easing:'ease-in-out', fill:'forwards'}); }
  splash.classList.add('out'); setTimeout(() => { document.documentElement.classList.remove('intro'); splash.remove(); }, 470);
}, 700);

// bulle élastique : l'avant part vite, l'arrière la rattrape
const menu = document.querySelector('nav'), pill = document.createElement('i');
pill.id = 'pill'; menu.prepend(pill);
let pillAt;
function movePill(force) {
  const b = menu.querySelector('button.on');
  if (!b || (b.offsetLeft === pillAt && !force)) return;
  const forward = b.offsetLeft > pillAt, fast = '.22s cubic-bezier(.3,.7,.4,1)', slow = '.38s cubic-bezier(.5,0,.2,1.25) .1s';
  pill.style.transition = pillAt === undefined || force ? 'none' : `left ${forward ? slow : fast}, right ${forward ? fast : slow}`;
  pill.style.left = b.offsetLeft + 'px';
  pill.style.right = menu.clientWidth - b.offsetLeft - b.offsetWidth + 'px';
  pill.style.top = b.offsetTop + 'px'; pill.style.height = b.offsetHeight + 'px';
  pillAt = b.offsetLeft;
}
new MutationObserver(() => movePill()).observe(document.getElementById('app'), {childList:true});
addEventListener('resize', () => movePill(true));
movePill();
