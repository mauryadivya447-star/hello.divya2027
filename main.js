import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {FontLoader} from 'three/addons/loaders/FontLoader.js';
import {TextGeometry} from 'three/addons/geometries/TextGeometry.js';

/* ---------- renderer & scene ---------- */
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight, false);
renderer.setClearColor(0x03040b, 1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x03040b, 0.018);
const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 300);
camera.position.set(0, 0.5, 12);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

const goldLight = new THREE.PointLight(0xffd98a, 90, 45); goldLight.position.set(-6, 5, 8); scene.add(goldLight);
const cyanLight = new THREE.PointLight(0x7fe9ff, 60, 45); cyanLight.position.set(7, -2, 6); scene.add(cyanLight);
const violetLight = new THREE.PointLight(0x7a5cff, 40, 45); violetLight.position.set(0, -6, -6); scene.add(violetLight);
scene.add(new THREE.AmbientLight(0x1a2240, 0.6));

const additive = {blending: THREE.AdditiveBlending, depthWrite: false, transparent: true};
function makeTex(size, draw) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size); return new THREE.CanvasTexture(c);
}
const glowTex = makeTex(256, (g, s) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(255,217,138,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, s, s);
});
const chrome = new THREE.MeshStandardMaterial({color: 0xe9eef8, metalness: 1, roughness: 0.14});
const goldMat = new THREE.MeshStandardMaterial({color: 0xf1cf82, metalness: 1, roughness: 0.25, emissive: 0x5a3d10, emissiveIntensity: 0.4});
const FONT = 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/fonts/helvetiker_bold.typeface.json';

/* ---------- stars & motes ---------- */
const STARS = 2600;
const starPos = new Float32Array(STARS * 3), starCol = new Float32Array(STARS * 3);
for (let i = 0; i < STARS; i++) {
  const r = 40 + Math.random() * 70, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
  starPos[i * 3] = r * Math.sin(ph) * Math.cos(th); starPos[i * 3 + 1] = r * Math.cos(ph); starPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  const c = Math.random() < 0.2 ? new THREE.Color(0xbfe9ff) : new THREE.Color(0xffffff);
  starCol.set([c.r, c.g, c.b], i * 3);
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({size: 0.16, vertexColors: true, sizeAttenuation: true, ...additive, opacity: 0.9}));
scene.add(stars);

const MOTES = 520;
const motePos = new Float32Array(MOTES * 3), moteR = new Float32Array(MOTES), moteA = new Float32Array(MOTES), moteY = new Float32Array(MOTES);
for (let i = 0; i < MOTES; i++) { moteR[i] = 3 + Math.random() * 6; moteA[i] = Math.random() * Math.PI * 2; moteY[i] = (Math.random() - 0.5) * 6; }
const moteGeo = new THREE.BufferGeometry();
moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({size: 0.05, color: 0xffe2a0, sizeAttenuation: true, ...additive, opacity: 0.8}));
scene.add(motes);

/* ---------- the clock ---------- */
const clock = new THREE.Group(); scene.add(clock);
const dialTex = makeTex(1024, (g, s) => {
  const c = s / 2;
  const bg = g.createRadialGradient(c, c, 0, c, c, c);
  bg.addColorStop(0, '#16225a'); bg.addColorStop(0.7, '#070b1f'); bg.addColorStop(1, '#03040b');
  g.fillStyle = bg; g.fillRect(0, 0, s, s);
  g.strokeStyle = 'rgba(255,217,138,0.7)'; g.lineWidth = 4;
  for (let i = 0; i < 60; i++) {
    const a = i / 60 * Math.PI * 2, r1 = c * 0.9, r2 = c * (i % 5 === 0 ? 0.8 : 0.85);
    g.beginPath(); g.moveTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1); g.lineTo(c + Math.cos(a) * r2, c + Math.sin(a) * r2); g.stroke();
  }
  g.font = '600 96px Unbounded, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ffe2a0'; g.shadowColor = '#f1c46a'; g.shadowBlur = 26;
  for (let n = 1; n <= 12; n++) {
    const a = n / 12 * Math.PI * 2 - Math.PI / 2;
    g.fillText(String(n), c + Math.cos(a) * c * 0.68, c + Math.sin(a) * c * 0.68);
  }
});
const dial = new THREE.Mesh(new THREE.CircleGeometry(2.2, 128),
  new THREE.MeshStandardMaterial({map: dialTex, emissiveMap: dialTex, emissive: 0xffffff, emissiveIntensity: 0.5, metalness: 0.2, roughness: 0.5}));
clock.add(dial);
const bezel = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.14, 64, 200), chrome); clock.add(bezel);
const bezelHalo = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.02, 16, 220), new THREE.MeshBasicMaterial({color: 0xf1cf82, ...additive, opacity: 0.8}));
clock.add(bezelHalo);
const clockGlow = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex, color: 0xf1cf82, ...additive, opacity: 0.35}));
clockGlow.scale.set(10, 10, 1); clockGlow.position.z = -0.6; clock.add(clockGlow);
function hand(len, w, th, mat) {
  const p = new THREE.Group(); p.position.z = 0.08;
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, th), mat); m.position.y = len / 2; p.add(m);
  clock.add(p); return p;
}
const hourH = hand(1.1, 0.13, 0.07, chrome);
const minH = hand(1.7, 0.09, 0.05, chrome);
const secH = hand(1.9, 0.03, 0.02, goldMat);
const hub = new THREE.Mesh(new THREE.SphereGeometry(0.12, 32, 32), chrome); hub.position.z = 0.1; clock.add(hub);

/* ---------- years ---------- */
const y26 = new THREE.Group(), y27 = new THREE.Group();
scene.add(y26, y27);
y26.position.z = -2.4; y27.position.z = -2.4;
y27.scale.setScalar(0.001);
const mat26 = new THREE.MeshStandardMaterial({color: 0x7d889f, metalness: 1, roughness: 0.3, transparent: true, opacity: 0});
new FontLoader().load(FONT, font => {
  const make = (str, mat) => {
    const geo = new TextGeometry(str, {font, size: 2.2, depth: 0.42, curveSegments: 12,
      bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 4});
    geo.center(); return new THREE.Mesh(geo, mat);
  };
  y26.add(make('2026', mat26));
  y27.add(make('2027', chrome));
}, undefined, () => {});

/* ---------- portal ---------- */
const portal = new THREE.Group(); scene.add(portal);
portal.visible = false; portal.scale.setScalar(0.001);
const pRing = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.12, 96, 300), chrome); portal.add(pRing);
const pDisc = new THREE.Mesh(new THREE.CircleGeometry(2.25, 128), new THREE.MeshBasicMaterial({
  map: makeTex(512, (g, s) => {
    const c = s / 2, gr = g.createRadialGradient(c, c, c * 0.2, c, c, c);
    gr.addColorStop(0, 'rgba(4,6,20,1)'); gr.addColorStop(0.6, 'rgba(40,70,160,0.55)');
    gr.addColorStop(0.92, 'rgba(127,233,255,0.9)'); gr.addColorStop(1, 'rgba(127,233,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
  }), transparent: true, depthWrite: false}));
pDisc.position.z = -0.05; portal.add(pDisc);
const pHalo = new THREE.Mesh(new THREE.TorusGeometry(2.62, 0.012, 24, 300), new THREE.MeshBasicMaterial({color: 0x7fe9ff, ...additive, opacity: 0.9}));
portal.add(pHalo);
const VN = 900;
const vPos = new Float32Array(VN * 3), vR = new Float32Array(VN), vA = new Float32Array(VN), vS = new Float32Array(VN);
for (let i = 0; i < VN; i++) { vR[i] = 0.4 + Math.random() * 2.6; vA[i] = Math.random() * Math.PI * 2; vS[i] = 0.6 + Math.random() * 1.2; }
const vGeo = new THREE.BufferGeometry();
vGeo.setAttribute('position', new THREE.BufferAttribute(vPos, 3));
const vortex = new THREE.Points(vGeo, new THREE.PointsMaterial({size: 0.06, color: 0xffe2a0, sizeAttenuation: true, ...additive, opacity: 0.95}));
portal.add(vortex);
let surge = 1;

/* ---------- confetti ---------- */
const CN = 320;
const cPos = new Float32Array(CN * 3), cCol = new Float32Array(CN * 3), cVy = new Float32Array(CN), cPh = new Float32Array(CN);
const PAL = [0xffd76a, 0xffffff, 0x7fe9ff, 0x8b5cff, 0xd7dde8, 0xff8fb8];
for (let i = 0; i < CN; i++) {
  cPos[i * 3] = (Math.random() - 0.5) * 26; cPos[i * 3 + 1] = Math.random() * 16 - 4; cPos[i * 3 + 2] = (Math.random() - 0.5) * 8;
  const c = new THREE.Color(PAL[Math.floor(Math.random() * PAL.length)]);
  cCol.set([c.r, c.g, c.b], i * 3);
  cVy[i] = 0.9 + Math.random() * 1.2; cPh[i] = Math.random() * 6.28;
}
const cGeo = new THREE.BufferGeometry();
cGeo.setAttribute('position', new THREE.BufferAttribute(cPos, 3));
cGeo.setAttribute('color', new THREE.BufferAttribute(cCol, 3));
const confetti = new THREE.Points(cGeo, new THREE.PointsMaterial({size: 0.16, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false}));
confetti.visible = false; scene.add(confetti);

/* ---------- fireworks ---------- */
const bursts = [], rockets = [];
function halfExtent() {
  const hh = camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  return {hh, hw: hh * camera.aspect};
}
function skyPoint() {
  const {hh, hw} = halfExtent();
  return {x: (Math.random() * 2 - 1) * hw * 0.8, y: (-0.05 + Math.random() * 0.8) * hh, z: (Math.random() * 2 - 1) * 2};
}
function spawnBurst(x, y, z, o = {}) {
  const n = o.n || 150, color = o.color ?? PAL[Math.floor(Math.random() * PAL.length)];
  const type = o.type || (Math.random() < 0.5 ? 'sphere' : 'ring');
  const speed = o.speed || 5;
  const pos = new Float32Array(n * 3), vel = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    let dx, dy, dz, s;
    if (type === 'ring') {
      const a = i / n * Math.PI * 2;
      dx = Math.cos(a); dy = Math.sin(a); dz = (Math.random() - 0.5) * 0.2; s = speed * (0.85 + Math.random() * 0.15);
    } else {
      const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
      dx = Math.sin(ph) * Math.cos(th); dy = Math.cos(ph); dz = Math.sin(ph) * Math.sin(th); s = speed * (0.4 + Math.random() * 0.6);
    }
    vel[i * 3] = dx * s; vel[i * 3 + 1] = dy * s; vel[i * 3 + 2] = dz * s;
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({size: o.size || 0.14, color, ...additive, opacity: 1});
  const pts = new THREE.Points(geo, mat);
  scene.add(pts);
  bursts.push({pts, geo, mat, vel, pos, n, life: 0, max: 1.9 + Math.random() * 0.8});
}
function launch(x, z, color) {
  const {hh} = halfExtent();
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({size: 0.24, color: 0xfff3d6, ...additive}));
  scene.add(pts);
  rockets.push({pts, x, z, y0: -hh * 1.1, y1: 0, t: 0, dur: 0.9 + Math.random() * 0.3, color, yTarget: (0.25 + Math.random() * 0.55) * hh});
}
function randomFirework() { const p = skyPoint(); launch(p.x, p.z, PAL[Math.floor(Math.random() * PAL.length)]); }

/* ---------- tweens ---------- */
const tweens = [];
const easeIO = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function tween(dur, fn, delay = 0, done = null) { tweens.push({t: -delay, dur, fn, done}); }

/* ---------- camera ---------- */
const CAMS = [{x: 0, y: 0.5, z: 12, look: 0}, {x: 0, y: 0, z: 10.5, look: 0}, {x: 0, y: 0, z: 11.5, look: 0},
  {x: 0, y: 0.4, z: 15.5, look: 0}, {x: 0, y: 0.2, z: 13, look: 0}];
const cam = {x: 0, y: 0.5, z: 15, look: 0};
let idx = 0, busy = false, shake = 0, fwMode = 0, fwNext = 0, clockT = 0;
let mx = 0, my = 0, pmx = 0, pmy = 0;
addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, {passive: true});
const narrow = () => innerWidth / innerHeight < 0.8;

/* ---------- loop ---------- */
const t0 = performance.now();
let last = t0;
function frame(now) {
  const t = (now - t0) / 1000, dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  const n = narrow();
  const target = CAMS[idx];
  const k = 1 - Math.exp(-dt * 1.6);
  const dist = n ? 1.45 : 1;
  cam.x += (target.x - cam.x) * k;
  cam.y += (target.y - cam.y) * k;
  cam.z += (target.z * dist - cam.z) * k;
  pmx += (mx - pmx) * (1 - Math.exp(-dt * 3));
  pmy += (my - pmy) * (1 - Math.exp(-dt * 3));
  shake *= Math.exp(-dt * 3);
  camera.position.set(cam.x + pmx * 0.5 + Math.sin(t * 0.2) * 0.25 + (Math.random() - 0.5) * shake,
    cam.y - pmy * 0.3 + (Math.random() - 0.5) * shake, cam.z);
  camera.lookAt(0, n ? -1.1 : 0, 0);
  camera.aspect = innerWidth / innerHeight;

  // tweens
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    tw.t += dt;
    if (tw.t < 0) continue;
    const p = tw.dur > 0 ? Math.min(tw.t / tw.dur, 1) : 1;
    if (tw.fn) tw.fn(easeIO(p));
    if (p >= 1) { tweens.splice(i, 1); if (tw.done) tw.done(); }
  }

  // clock
  if (clock.visible) {
    const minutes = 57 + 3 * clockT;
    minH.rotation.z = -(minutes / 60) * Math.PI * 2;
    hourH.rotation.z = -((11 + minutes / 60) / 12) * Math.PI * 2;
    secH.rotation.z -= dt * (1 / 60) * (1 + 40 * clockT) * Math.PI * 2;
    clockGlow.material.opacity = 0.3 + 0.12 * Math.sin(t * 1.4);
    bezelHalo.material.opacity = 0.6 + 0.3 * Math.sin(t * 2.1);
  }

  // portal vortex
  if (portal.visible) {
    for (let i = 0; i < VN; i++) {
      vR[i] -= dt * 0.14 * surge * (0.5 + vR[i] * 0.25);
      if (vR[i] < 0.25) vR[i] = 2.6;
      vA[i] += dt * vS[i] * (1 + surge * 0.5) * (1.3 / (vR[i] + 0.4));
      vPos[i * 3] = Math.cos(vA[i]) * vR[i];
      vPos[i * 3 + 1] = Math.sin(vA[i]) * vR[i];
      vPos[i * 3 + 2] = Math.sin(vA[i] * 2 + vR[i]) * 0.25;
    }
    vGeo.attributes.position.needsUpdate = true;
    portal.rotation.z += dt * 0.08;
    pHalo.rotation.z -= dt * 0.2;
  }

  // motes & stars
  for (let i = 0; i < MOTES; i++) {
    moteA[i] += dt * 0.05 * (0.5 + moteR[i] * 0.1);
    motePos[i * 3] = Math.cos(moteA[i]) * moteR[i];
    motePos[i * 3 + 1] = moteY[i] + Math.sin(t * 0.5 + i) * 0.2;
    motePos[i * 3 + 2] = Math.sin(moteA[i]) * moteR[i];
  }
  moteGeo.attributes.position.needsUpdate = true;
  motes.material.opacity = 0.5 + 0.4 * Math.sin(t * 2.3);
  stars.rotation.y += dt * 0.004;

  // confetti
  if (confetti.visible) {
    for (let i = 0; i < CN; i++) {
      cPos[i * 3 + 1] -= cVy[i] * dt;
      cPos[i * 3] += Math.sin(t * 1.2 + cPh[i]) * 0.6 * dt;
      if (cPos[i * 3 + 1] < -8) cPos[i * 3 + 1] = 9 + Math.random() * 4;
    }
    cGeo.attributes.position.needsUpdate = true;
  }

  // auto fireworks
  if (fwMode) {
    fwNext -= dt;
    if (fwNext <= 0) { randomFirework(); fwNext = fwMode === 3 ? 1.1 : 2.6; }
  }

  // rockets
  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i];
    r.t += dt;
    const p = Math.min(r.t / r.dur, 1);
    const y = r.y0 + (r.yTarget - r.y0) * (1 - Math.pow(1 - p, 3));
    r.pts.position.set(r.x, y, r.z);
    if (p >= 1) {
      scene.remove(r.pts); r.pts.geometry.dispose(); r.pts.material.dispose();
      rockets.splice(i, 1);
      spawnBurst(r.x, r.yTarget, r.z, {color: r.color, type: Math.random() < 0.5 ? 'ring' : 'sphere', speed: 4 + Math.random() * 2.5});
      shake = Math.max(shake, 0.04);
    }
  }

  // bursts
  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i];
    b.life += dt;
    if (b.life > b.max) {
      scene.remove(b.pts); b.geo.dispose(); b.mat.dispose(); bursts.splice(i, 1); continue;
    }
    const damp = Math.exp(-dt * 1.3);
    for (let j = 0; j < b.n * 3; j += 3) {
      b.vel[j] *= damp; b.vel[j + 1] = b.vel[j + 1] * damp - dt * 1.1; b.vel[j + 2] *= damp;
      b.pos[j] += b.vel[j] * dt; b.pos[j + 1] += b.vel[j + 1] * dt; b.pos[j + 2] += b.vel[j + 2] * dt;
    }
    b.geo.attributes.position.needsUpdate = true;
    b.mat.opacity = Math.max(0, 1 - b.life / b.max) * (b.life < 0.15 ? b.life / 0.15 : 1);
  }

  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

/* ---------- tap the sky to launch a firework ---------- */
canvas.addEventListener('pointerdown', e => {
  if (idx < 3) return;
  const {hh, hw} = halfExtent();
  const x = (e.clientX / innerWidth * 2 - 1) * hw;
  launch(x, 0, PAL[Math.floor(Math.random() * PAL.length)]);
});

/* ---------- story ---------- */
const scenes = [...document.querySelectorAll('.scene')];
const chapter = document.getElementById('chapter');
const flashEl = document.getElementById('flash');
const finalBtn = document.getElementById('finalBtn');
const CHAPTERS = ['Chapter 01', 'Chapter 02', 'Chapter 03', 'Chapter 04', 'Chapter 05'];

function resetScene() {
  clockT = 0;
  clock.visible = true; clock.scale.setScalar(1); clock.rotation.z = 0;
  portal.visible = false; portal.scale.setScalar(0.001);
  y27.scale.setScalar(0.001); y27.rotation.y = 0;
  mat26.opacity = 0;
  confetti.visible = false; fwMode = 0; surge = 1;
}
function go(n) {
  idx = n;
  scenes.forEach((s, i) => s.classList.toggle('on', i === n));
  chapter.textContent = CHAPTERS[n];
  if (n === 0) resetScene();
  if (n === 1) tween(5, p => { clockT = p; }, 0.3);
  if (n === 2) {
    portal.visible = true;
    tween(2.6, p => portal.scale.setScalar(Math.max(0.001, p)), 0.4);
    mat26.opacity = 1;
    tween(2.4, p => { mat26.opacity = 1 - p; }, 0.2);
    tween(3, p => { y27.scale.setScalar(Math.max(0.001, p)); y27.rotation.y = (1 - p) * -1.4; }, 0.9);
    surge = 3;
    tween(4, p => { surge = 3 - 2 * p; }, 0.5);
  }
  if (n === 3) { fwMode = 3; fwNext = 0; confetti.visible = true; }
  if (n === 4) { fwMode = 4; fwNext = 0.6; }
}
function flashNow(peak = 1, dur = 1.2) {
  tween(dur, p => { flashEl.style.opacity = peak * (p < 0.12 ? p / 0.12 : 1 - (p - 0.12) / 0.88); });
}
const boom = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex, color: 0xfff1c8, ...additive, opacity: 0}));
boom.scale.set(0.1, 0.1, 1); scene.add(boom);

const acts = {
  begin() {
    if (busy) return; busy = true;
    tween(1.8, p => { clock.rotation.z = p * Math.PI * 2; clock.scale.setScalar(1 + 0.1 * Math.sin(p * Math.PI)); }, 0, () => {
      clock.rotation.z = 0; clock.scale.setScalar(1); busy = false; go(1);
    });
  },
  magic() {
    if (busy) return; busy = true;
    shake = 1.4; flashNow(1, 1.4);
    spawnBurst(0, 0, 0, {n: 260, color: 0xffd98a, speed: 9, size: 0.12, type: 'sphere'});
    tween(1.8, p => { boom.scale.setScalar(0.5 + p * 40); boom.material.opacity = (1 - p) * 0.95; });
    tween(1.2, p => { clock.scale.setScalar(Math.max(0.001, 1 - p)); clock.rotation.z = p * 2; }, 0.5, () => { clock.visible = false; });
    setTimeout(() => { busy = false; go(2); }, 1000);
  },
  open() {
    if (busy) return; busy = true;
    tween(1, p => { surge = 3 + p * 7; }, 0, () => { surge = 3; });
    spawnBurst(0, 0, 0.2, {n: 220, color: 0xf1cf82, speed: 7, type: 'ring', size: 0.13});
    flashNow(0.55, 1);
    setTimeout(() => { busy = false; go(3); }, 900);
  },
  continue() {
    if (busy) return; busy = true;
    go(4); setTimeout(() => { busy = false; }, 600);
  },
  celebrate() {
    if (busy) return; busy = true;
    finalBtn.textContent = 'Watch the story again';
    finalBtn.dataset.act = 'replay';
    busy = false;
    fwMode = 0;
    confetti.visible = true;
    flashNow(0.4, 1.1);
    for (let i = 0; i < 40; i++) {
      tween(0.01, null, 0.1 + i * 0.16, () => {
        if (i % 6 === 0) { const {hh, hw} = halfExtent(); spawnBurst((Math.random() * 2 - 1) * hw * 0.5, hh * 0.45, 0, {n: 220, color: 0xffd98a, speed: 8, type: 'ring', size: 0.13}); }
        else randomFirework();
      });
    }
    tween(0.01, null, 6.6, () => { fwMode = 4; fwNext = 1; });
  },
  replay() {
    if (busy) return;
    finalBtn.textContent = 'Celebrate 2027';
    finalBtn.dataset.act = 'celebrate';
    go(0);
  }
};
document.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => acts[b.dataset.act]()));
document.querySelectorAll('.scene .line').forEach(el => { /* reveal handled by CSS */ });

/* ---------- keyboard: Enter advances the current story button ---------- */
addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  const b = scenes[idx].querySelector('[data-act]');
  if (b && document.activeElement === document.body) b.click();
});
