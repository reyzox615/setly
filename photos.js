const PHOTOS = {
'Développé couché':'Barbell_Bench_Press_-_Medium_Grip','Développé incliné haltères':'Incline_Dumbbell_Press','Écarté à la poulie':'Cable_Crossover',
'Rowing haltère un bras':'One-Arm_Dumbbell_Row','Tirage vertical':'Full_Range-Of-Motion_Lat_Pulldown','Rowing assis':'Seated_Cable_Rows','Pull-over haltère':'Straight-Arm_Dumbbell_Pullover',
'Développé militaire':'Barbell_Shoulder_Press','Élévations latérales':'Side_Lateral_Raise','Curl barre':'Barbell_Curl','Curl marteau':'Hammer_Curls',
'Extension poulie':'Triceps_Pushdown','Dips':'Dips_-_Triceps_Version','Crunch à la machine':'Ab_Crunch_Machine','Reverse crunch':'Reverse_Crunch','Gainage':'Plank','Bicycle crunch':'Air_Bike',
'Squat':'Barbell_Squat','Presse à cuisses':'Leg_Press','Soulevé de terre roumain':'Romanian_Deadlift','Leg curl':'Lying_Leg_Curls','Hip thrust':'Barbell_Hip_Thrust','Fentes':'Dumbbell_Lunges','Mollets debout':'Standing_Calf_Raises'
};
// photos (départ et arrivée) regroupées dans pics.bin : aucun lien externe
const NO_PIC = 'Illustration indisponible pour cet exercice';
const photo = name => `<div class="pic" data-pic="${esc(name)}">Chargement de l’illustration…</div>`;
let picPack, picUrls = {};
function loadPics() {
  if (picPack) return picPack;
  const stop = new AbortController(); setTimeout(() => stop.abort(), 15000);
  return picPack = fetch('pics.bin', {signal:stop.signal}).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(buf => {
    const n = new DataView(buf).getUint32(0, true);
    return {buf, start:4+n, index:JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)))};
  }).catch(e => { picPack = null; throw e; });
}
function fillPics() {
  document.querySelectorAll('.pic:not([data-done])').forEach(box => {
    box.dataset.done = 1;
    const name = box.dataset.pic, fail = () => box.textContent = NO_PIC;
    loadPics().then(({buf, start, index}) => {
      if (!index[name]) return fail();
      const [at, len] = index[name], img = new Image();
      img.alt = name + ' : départ et arrivée'; img.onerror = fail; img.onload = () => box.classList.add('ok');
      img.src = picUrls[name] ||= URL.createObjectURL(new Blob([new Uint8Array(buf, start+at, len)], {type:'image/jpeg'}));
      box.replaceChildren(img);
    }).catch(fail);
  });
}
new MutationObserver(fillPics).observe(document.getElementById('app'), {childList:true, subtree:true});
