(() => {
if (!window.THREE) return; // hors ligne : le dessin 2D reste affiché
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 0.7, 1, 1000);
const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const body = new THREE.Group(), canvas = renderer.domElement;
scene.add(body);
canvas.style.cssText = 'width:100%;touch-action:pan-y;cursor:grab;display:block';
let zoom = 1, loading;
// stries le long des fibres + éclairage doux
const material = () => new THREE.ShaderMaterial({side:THREE.DoubleSide, uniforms:{color:{value:new THREE.Color()}},
  vertexShader:'attribute float fib;varying float f;varying vec3 n;void main(){f=fib*.01;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 color;varying float f;varying vec3 n;void main(){float l=abs(dot(normalize(n),normalize(vec3(.35,.45,.82))));float s=.9+.1*sin(f*11.)*sin(f*4.3+1.);gl_FragColor=vec4(color*(.34+.72*l)*s+vec3(pow(l,24.)*.12),1.);}'});
function load() {
  return loading ||= fetch('muscles.bin').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(buf => {
    const size = new DataView(buf).getUint32(0, true);
    let at = 4 + size;
    for (const p of JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, size)))) {
      const pos = new Float32Array(new Int16Array(buf, at, p.v*3)).map(v => v/100), fib = new Int16Array(buf, at + p.v*6, p.v);
      at += Math.ceil(p.v*8/4)*4;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('fib', new THREE.BufferAttribute(fib, 1));
      geo.setIndex(new THREE.BufferAttribute(new Uint32Array(buf, at, p.f*3), 1));
      at += p.f*12;
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, material());
      mesh.position.y = -85; mesh.userData.name = p.g; mesh.userData.parts = p.n; body.add(mesh);
    }
  });
}
function draw() {
  body.children.forEach(m => m.material.uniforms.color.value.set(m.userData.name === 'tendon' ? '#e9e4dc' : m.userData.name === muscle ? '#2f6bff' : MUSCLES[m.userData.name] ? '#c4452f' : '#c9ced9'));
  camera.position.z = 290/zoom; renderer.render(scene, camera);
}
let x0 = 0, last = 0, down = false;
canvas.onpointerdown = e => { down = true; x0 = last = e.clientX; canvas.setPointerCapture(e.pointerId); };
canvas.onpointermove = e => { if (down) { body.rotation.y += (e.clientX - last)*.012; last = e.clientX; draw(); } };
canvas.onpointercancel = () => down = false;
canvas.onpointerup = e => {
  down = false;
  if (Math.abs(e.clientX - x0) > 6) return;
  const r = canvas.getBoundingClientRect(), ray = new THREE.Raycaster();
  ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1, y:1-(e.clientY-r.top)/r.height*2}, camera);
  const hit = ray.intersectObjects(body.children)[0], name = hit?.object.userData.name;
  if (MUSCLES[name]) anat = {g:name, n:hit.object.userData.parts.find(x => hit.faceIndex < x[1])?.[0]};
  if (MUSCLES[name]) { muscle = name; render(); }
};
const bar = document.createElement('div');
bar.className = 'chips'; bar.style.justifyContent = 'center';
bar.innerHTML = '<button>Retourner</button><button>Zoom +</button><button>Zoom −</button>';
const [flip, more, less] = bar.children;
flip.onclick = () => { body.rotation.y += Math.PI; draw(); };
more.onclick = () => { zoom = Math.min(2.2, zoom*1.3); draw(); };
less.onclick = () => { zoom = Math.max(1, zoom/1.3); draw(); };
const credit = document.createElement('small');
credit.innerHTML = 'Modèle : <a href="https://github.com/LluisV/Z-Anatomy">Z-Anatomy / BodyParts3D</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>, simplifié';
const root = document.getElementById('app');
new MutationObserver(() => {
  const box = root.querySelector('.card.body');
  if (!box || box.contains(canvas)) return;
  load().then(() => {
    if (!box.isConnected || box.contains(canvas)) return;
    box.style.display = 'block'; box.replaceChildren(canvas, bar, credit);
    const w = box.clientWidth - 32; renderer.setSize(w, w/.7, false); draw();
  }).catch(() => loading = null);
}).observe(root, {childList:true});
})();
