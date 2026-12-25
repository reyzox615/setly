const SKEY = 'setly-sync';
let conf = null, syncState = '', syncing = false, again = false, syncTimer;
try { conf = JSON.parse(localStorage.getItem(SKEY)); } catch (e) {}

function syncPanel() {
  return `<div class="card"><h2>Synchronisation</h2>${conf ? `<p>Compte : <b>${esc(conf.owner)}</b></p><p id="syncstate">${esc(syncState)}</p>
  <button data-sync="now">Synchroniser</button> <button class="danger" data-sync="off">Désactiver</button>` :
  `<div class="row"><input id="owner" placeholder="Nom d’utilisateur GitHub" autocapitalize="off" autocorrect="off"></div>
  <div class="row"><input id="token" type="password" placeholder="Jeton GitHub"></div><button class="primary" data-sync="on">Activer</button>`}</div>`;
}
function setState(text) { syncState = text; const el = document.getElementById('syncstate'); if (el) el.textContent = text; }
function planSync() { if (!conf) return; clearTimeout(syncTimer); syncTimer = setTimeout(sync, 4000); }

const api = (path, options = {}) => fetch(`https://api.github.com/repos/${conf.owner}/setly-data/${path}`,
  {...options, cache:'no-store', headers:{Authorization:`Bearer ${conf.token}`, Accept:'application/vnd.github+json'}});
const encode = text => { let s = ''; new TextEncoder().encode(text).forEach(b => s += String.fromCharCode(b)); return btoa(s); };
const decode = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g,'')), c => c.charCodeAt(0)));

// Pour chaque séance, la version modifiée le plus récemment gagne
function merge(remote) {
  let changed = false;
  for (const s of remote.sessions || []) {
    const mine = data.sessions.find(x => x.id === s.id);
    if (!mine) { data.sessions.push(s); changed = true; }
    else {
      // une séance terminée ou annulée sur un appareil le reste ; la première clôture compte
      const ends = [mine.endedAt, s.endedAt].filter(Boolean), gone = mine.deletedAt || s.deletedAt, before = JSON.stringify(mine);
      const first = [mine, s].filter(x => x.endedAt).sort((a,b) => a.endedAt - b.endedAt)[0], start = first?.startedAt;
      if (s.updatedAt > mine.updatedAt) Object.assign(mine, s);
      if (gone) mine.deletedAt = gone;
      if (ends.length) {
        if (!mine.endedAt) mine.finished = true;
        mine.startedAt = start; mine.endedAt = Math.min(...ends); mine.durationSec = Math.floor((mine.endedAt - mine.startedAt)/1000);
      }
      if (JSON.stringify(mine) !== before) changed = true;
    }
  }
  for (const [name, v] of Object.entries(remote.custom || {}))
    if (!data.custom?.[name]) { data.custom = {...data.custom, [name]:v}; EXOS[name] = v; changed = true; }
  if ((remote.profile?.updatedAt || 0) > (data.profile?.updatedAt || 0)) { data.profile = remote.profile; changed = true; }
  if ((remote.gymAt || 0) > (data.gymAt || 0)) { data.gym = remote.gym; data.gymAt = remote.gymAt; changed = true; }
  return changed;
}
async function sync() {
  if (!conf || locked) return;
  if (syncing) { again = true; return; }
  syncing = true; setState('Synchronisation…');
  try {
    let res = await api('contents/data.json'), sha, text = '';
    if (res.ok) {
      const file = await res.json(); sha = file.sha;
      const content = file.content || (await (await api('git/blobs/' + sha)).json()).content;
      text = decode(content);
      if (merge(JSON.parse(text))) { save(); if (page !== 'edit' && page !== 'live') render(); }
    } else if (res.status !== 404) throw res.status;
    const mine = JSON.stringify(data);
    if (mine !== text) {
      res = await api('contents/data.json', {method:'PUT', body:JSON.stringify({message:'Synchronisation SETLY', content:encode(mine), sha})});
      if (res.status === 409) again = true; else if (!res.ok) throw res.status;
    }
    setState('Synchronisé à ' + new Date().toLocaleTimeString('fr-FR', {hour:'2-digit', minute:'2-digit'}));
  } catch (e) {
    setState(e === 401 ? 'Jeton refusé ou expiré' : e === 403 ? 'Accès refusé : vérifie les droits du jeton' : e === 404 ? 'Dépôt setly-data introuvable' : 'Échec : vérifie la connexion');
  }
  syncing = false;
  if (again) { again = false; planSync(); }
}
document.addEventListener('click', ev => {
  const action = ev.target.closest('[data-sync]')?.dataset.sync;
  if (!action) return;
  if (action === 'on') {
    const owner = document.getElementById('owner').value.trim(), token = document.getElementById('token').value.trim();
    if (!owner || !token) return;
    conf = {owner, token}; localStorage.setItem(SKEY, JSON.stringify(conf));
  }
  if (action === 'off') { conf = null; localStorage.removeItem(SKEY); }
  render(); sync();
});
document.addEventListener('visibilitychange', sync);
addEventListener('load', sync);
