(() => {
if (!window.THREE) return; // hors ligne : le dessin 2D reste affiché
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 0.75, 1, 100);
camera.position.z = 17;
const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const body = new THREE.Group(), zones = [];
scene.add(body, new THREE.HemisphereLight(0xffffff, 0x556080, 1.1));
// muscle, x, y, z, rayons x/y/z ; mirror = des deux côtés
function part(name, x, y, z, a, b, c, mirror) {
  (mirror ? [-1,1] : [0]).forEach(side => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1,24,18), new THREE.MeshStandardMaterial({roughness:.7}));
    m.scale.set(a,b,c); m.position.set(side ? side*x : x, y, z); m.userData.name = name;
    body.add(m); if (name) zones.push(m);
  });
}
part('',0,4.3,0,.55,.68,.55); part('',0,3.6,0,.28,.4,.28); part('',0,1.6,0,.95,1.8,.5); part('',0,-.2,0,.9,.6,.5);
part('',1.75,.1,0,.2,.9,.2,true); part('',1.95,-.95,0,.18,.3,.12,true); part('',.55,-2.5,0,.38,1.7,.38,true);
part('',.6,-5.1,0,.22,1.4,.22,true); part('',.6,-6.5,.25,.25,.15,.5,true);
part('Épaules',1.25,2.75,0,.55,.52,.55,true);
part('Pectoraux',.48,2.35,.4,.55,.45,.28,true);
part('Abdominaux',0,.9,.42,.5,1.05,.2);
part('Dos',.45,1.9,-.38,.58,1.25,.28,true);
part('Biceps',1.45,1.75,.14,.27,.7,.27,true);
part('Triceps',1.5,1.75,-.16,.28,.75,.27,true);
part('Fessiers',.42,-.4,-.4,.48,.52,.36,true);
part('Quadriceps',.56,-2,.18,.43,1.35,.36,true);
part('Ischio-jambiers',.56,-2.15,-.18,.4,1.2,.34,true);
part('Mollets',.6,-4.55,-.13,.3,.85,.3,true);
const canvas = renderer.domElement;
canvas.style.cssText = 'width:100%;touch-action:pan-y;cursor:grab';
function draw() {
  body.children.forEach(m => m.material.color.set(!m.userData.name ? '#d8ddea' : m.userData.name === muscle ? '#2f5bea' : '#d9604a'));
  renderer.render(scene, camera);
}
let x0 = 0, last = 0, down = false;
canvas.onpointerdown = e => { down = true; x0 = last = e.clientX; canvas.setPointerCapture(e.pointerId); };
canvas.onpointermove = e => { if (down) { body.rotation.y += (e.clientX - last) * .012; last = e.clientX; draw(); } };
canvas.onpointercancel = () => down = false;
canvas.onpointerup = e => {
  down = false;
  if (Math.abs(e.clientX - x0) > 6) return;
  const r = canvas.getBoundingClientRect(), ray = new THREE.Raycaster();
  ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1, y:1-(e.clientY-r.top)/r.height*2}, camera);
  const hit = ray.intersectObjects(body.children)[0];
  if (hit?.object.userData.name) { muscle = hit.object.userData.name; render(); }
};
const root = document.getElementById('app');
new MutationObserver(() => {
  const box = root.querySelector('.card.body');
  if (!box || box.contains(canvas)) return;
  box.replaceChildren(canvas);
  const w = box.clientWidth - 32; renderer.setSize(w, w/.75, false); draw();
}).observe(root, {childList:true});
})();
