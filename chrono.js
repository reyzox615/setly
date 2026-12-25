// durée calculée à partir d'heures enregistrées : elle continue même application fermée
const active = () => data.sessions.find(s => s.startedAt && !s.endedAt && !s.finished && !s.deletedAt);
const elapsed = s => Math.max(0, Math.floor(((s.endedAt || Date.now()) - s.startedAt)/1000));
const two = n => String(n).padStart(2,'0');
const clockText = t => t < 3600 ? `${Math.floor(t/60)} min ${two(t%60)} s` : `${Math.floor(t/3600)} h ${two(Math.floor(t/60)%60)} min ${two(t%60)} s`;
function durText(s) {
  const min = s.durationSec !== undefined ? Math.round(s.durationSec/60) : num(s.duration);
  if (s.durationSec === undefined && !min) return 'non chronométrée';
  return min < 60 ? `${min} min` : `${Math.floor(min/60)} h ${two(min%60)} min`;
}
function finishSession() {
  if (!cur.finished && !confirm('Terminer la séance ?')) return false;
  if (cur.startedAt && !cur.endedAt) { cur.endedAt = Date.now(); cur.durationSec = elapsed(cur); }
  cur.finished = true; end = 0; timerBox.hidden = true;
  return true;
}
setInterval(() => { const el = document.getElementById('clock'); if (el && cur?.startedAt) el.textContent = clockText(elapsed(cur)); }, 500);
document.addEventListener('click', ev => {
  if (ev.target.closest('[data-resume]')) { cur = active(); if (cur) { step = cur.step || 0; go('live'); } }
  if (ev.target.closest('[data-cancel]') && confirm('Annuler cette séance ? Elle ne sera pas enregistrée.')) {
    cur.deletedAt = Date.now(); end = 0; timerBox.hidden = true; save(); go('home');
  }
});
if (active()) { cur = active(); step = cur.step || 0; page = 'live'; }
