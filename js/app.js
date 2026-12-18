import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { UI, TOPICS, TOPIC_TEXT, LEAKS, LEAK_TEXT, MISSIONS } from './strings.js';
import { icon, sticker } from './icons.js';
import { FEATURES } from './features.js';

const $ = (id) => document.getElementById(id);
const stage = $('stage'), glBox = $('gl'), pinsBox = $('pins'), panel = $('panel'), hint = $('hint');
const isMobile = () => window.innerWidth <= 900;
/* İpucu hareketleri: çocuk neyin basılıp kaydırılacağını görsün diye sayfa ya da mod her açıldığında
   düğmeler kısa bir "basılma", kaydırıcılar kısa bir "kayma" gösterir. Hareket azaltma tercihinde kapalı. */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function cue(el, cls = 'cue', ms = 2600) {
  if (!el || calm()) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  clearTimeout(el['_' + cls]);
  el['_' + cls] = setTimeout(() => el.classList.remove(cls), ms);
}
// input[type=range] için: değeri biraz ileri geri kaydırıp eski yerine bırakır (oninput çalışır).
function demoRange(sl, amp = 0.15, dur = 1600) {
  if (!sl || calm()) return;
  const lo = +sl.min, hi = +sl.max, v0 = +sl.value, a = (hi - lo) * amp * (v0 + (hi - lo) * amp > hi ? -1 : 1), t0 = performance.now();
  let stop = false;
  sl.addEventListener('pointerdown', () => { stop = true; }, { once: true });
  sl.classList.add('demo');
  const step = (now) => {
    if (stop || !sl.isConnected) return sl.classList.remove('demo');
    const k = Math.min(1, (now - t0) / dur);
    sl.value = k < 1 ? v0 + a * Math.sin(Math.PI * k) : v0;
    sl.dispatchEvent(new Event('input'));
    if (k < 1) requestAnimationFrame(step); else sl.classList.remove('demo');
  };
  requestAnimationFrame(step);
}
const D2R = Math.PI / 180;
const smooth = (a, b, x) => { const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* ---------- dil ---------- */
let lang = localStorage.getItem('solarpes-kids-lang') || (navigator.language?.startsWith('tr') ? 'tr' : 'tr');
const t = (k) => UI[lang][k] ?? UI.tr[k] ?? k;
const TT = (k) => TOPIC_TEXT[lang][k];
function applyStatic() {
  document.documentElement.lang = lang;
  document.title = t('title');
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
}
$('langBtn').addEventListener('click', () => {
  lang = lang === 'tr' ? 'en' : 'tr';
  localStorage.setItem('solarpes-kids-lang', lang);
  applyStatic(); buildPins(); renderPanel(); renderAlbum();
  hooks.lang.forEach((f) => f());
});

/* ---------- ilerleme (yalnızca bu tarayıcıda) ---------- */
const KEY = 'solarpes-kids-v1';
let prog = load();
function load() {
  try { return { topics: {}, seen: {}, missions: {}, leaks: {}, extra: {}, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
  catch { return { topics: {}, seen: {}, missions: {}, leaks: {}, extra: {} }; }
}
const save = () => localStorage.setItem(KEY, JSON.stringify(prog));
let fresh = new Set();          // albümde "yeni" animasyonu alacak çıkartmalar

/* ---------- renderer ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
glBox.appendChild(renderer.domElement);

const scene = new THREE.Scene();
// Ortam yansıması: geçici oda sahnesi ve üretici iş bitince bellekten atılır; doku, 3B bağlamı
// geri geldiğinde yenisiyle değiştirilmek üzere saklanır.
function createEnvironment() {
  const gen = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment();
  const target = gen.fromScene(room, 0.04);
  room.dispose?.(); gen.dispose();
  return target;
}
let envTarget = createEnvironment();
scene.environment = envTarget.texture;
scene.environmentIntensity = 0.45;

const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 600);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.screenSpacePanning = true;
controls.minDistance = 7;
controls.maxDistance = 120;
controls.maxPolarAngle = 1.47;
// Sayfa kaydırması korunur: tekerlek sayfayı kaydırır, Ctrl/⌘ + tekerlek ya da +/− düğmeleri yakınlaştırır.
controls.enableZoom = false;
glBox.addEventListener('pointerdown', () => endSwing(), { capture: true });
glBox.addEventListener('wheel', (e) => { controls.enableZoom = e.ctrlKey || e.metaKey; }, { capture: true });
controls.addEventListener('change', () => invalidate(true));

const hemi = new THREE.HemisphereLight(0xf4f7ff, 0xb9a98c, 1.35);
const sun = new THREE.DirectionalLight(0xfff3e2, 2.6);
sun.castShadow = true;
// tümleşik ekran kartlarında (Intel vb.) 4096² gölge haritası çok ağır: 2048 yeterince keskin
const gpuName = (() => { try { const g = renderer.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; } catch { return ''; } })();
const weakGPU = /intel|uhd|iris|hd graphics|mali|adreno|powervr|swiftshader|llvmpipe|microsoft basic/i.test(gpuName);
sun.shadow.mapSize.setScalar(isMobile() || weakGPU ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 160 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
sun.target.position.set(-1, 0, 2);
scene.add(hemi, sun, sun.target);

/* ---------- malzemeler: vurgu + termal kamera ---------- */
const hiCol = new THREE.Color('#ff8a3d');
const dimCol = new THREE.Color('#f3ead8');
const uIR = { value: 0 };
const uLeaks = { value: LEAKS.map((l) => new THREE.Vector3(...l.p)) };
const uLeakS = { value: LEAKS.map((l) => new THREE.Vector3(...(l.s || [1, 1, 1]))) };
const uLeakOn = { value: 1 };
// kaçak başına durum: 0 bulunmadı, 1 bulundu (kesik beyaz kontur), 2 seçili (sarı kontur)
const uLeakF = { value: LEAKS.map(() => 0) };
// grup başına termal "sıcaklık" (0 soğuk – 1 sıcak)
const HEAT = { window: 0.48, wall: 0.24, roof: 0.19, shading: 0.18, heatpump: 0.42, pv: 0.12, ev: 0.3, battery: 0.36, grid: 0.12, trees: 0.1, ctx: 0.06 };
const state = {};
const groupState = (k) => (state[k] ??= { hi: { value: 0 }, dim: { value: 0 }, heat: { value: HEAT[k] ?? 0.06 }, hiT: 0, dimT: 0, meshes: [] });

const IR_GLSL = `
uniform float uHi; uniform float uDim; uniform vec3 uHiCol; uniform vec3 uDimCol;
uniform float uIR; uniform float uHeat; uniform vec3 uLeaks[${LEAKS.length}]; uniform vec3 uLeakS[${LEAKS.length}]; uniform float uLeakOn; uniform float uLeakF[${LEAKS.length}];
varying vec3 vWP;
vec3 irRamp(float x) {
  vec3 c0 = vec3(.06,.04,.24), c1 = vec3(.32,.14,.58), c2 = vec3(.77,.22,.46), c3 = vec3(.95,.45,.21), c4 = vec3(1.,.84,.28), c5 = vec3(1.,.98,.86);
  x = clamp(x, 0., 1.) * 5.;
  if (x < 1.) return mix(c0, c1, x);
  if (x < 2.) return mix(c1, c2, x - 1.);
  if (x < 3.) return mix(c2, c3, x - 2.);
  if (x < 4.) return mix(c3, c4, x - 3.);
  return mix(c4, c5, x - 4.);
}`;
function patch(mat, gs, isGround) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uHi: gs.hi, uDim: gs.dim, uHiCol: { value: hiCol }, uDimCol: { value: dimCol }, uIR, uHeat: gs.heat, uLeaks, uLeakS, uLeakOn, uLeakF });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + IR_GLSL)
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb = mix(diffuseColor.rgb, uHiCol, uHi * 0.5);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float fr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.0);
        totalEmissiveRadiance += uHiCol * uHi * (0.12 + 1.3 * fr);`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
        float lum = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(vec3(lum), uDimCol, 0.5), uDim);
        if (uIR > 0.001) {
          float h = uHeat * (0.82 + 0.05 * clamp(vWP.y, 0., 8.));
          float ol = 0.0; vec3 oc = vec3(1.0);
          ${isGround ? '' : `for (int i = 0; i < ${LEAKS.length}; i++) {
            vec3 d = vWP - uLeaks[i]; float v = exp(-dot(d * d, uLeakS[i]) * 0.8); h += uLeakOn * 0.95 * v;
            if (uLeakF[i] > 0.5) {
              // bulunan kaçağın biçimi: ışımanın tıklama eşiğindeki eş-değer çizgisi
              float e = 1.0 - smoothstep(0.0, fwidth(v) * 1.8, abs(v - 0.28));
              float sel = step(1.5, uLeakF[i]);
              e *= mix(step(0.45, fract((vWP.x + vWP.y + vWP.z) * 3.0)), 1.0, sel);
              if (e > ol) { ol = e; oc = mix(vec3(1.0), vec3(1.0, 0.93, 0.3), sel); }
            }
          }`}
          float sh = 0.82 + 0.18 * abs(normalize(normal).z);
          vec3 ir = irRamp(h) * sh;
          ir = mix(ir, oc, ol * 0.95);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, ir, uIR);
          gl_FragColor.a = mix(gl_FragColor.a, 1.0, uIR * 0.7);
        }`);
  };
  mat.customProgramCacheKey = () => 'kid-' + (isGround ? 'g' : 'b');
}

const texLoader = new THREE.TextureLoader();
const texCache = {};
function loadTex(def) {
  const key = def.map + def.rep + def.off;
  if (texCache[key]) return texCache[key];
  const tx = texLoader.load('assets/tex/' + def.map, () => invalidate());
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.flipY = false;
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  if (def.rep) tx.repeat.set(def.rep[0], def.rep[1]);
  if (def.off) tx.offset.set(def.off[0], def.off[1]);
  return (texCache[key] = tx);
}
const OVERLAY = /H_LineWhite|H_KerbYellow|H_LED|EV_V12_Status_LED|EV_V12_Display/;
const BASE = /^(Y2_pav_|Y2_asphalt|Y2_dio_soil|Y2_context|Roof_Tile|H_Lawn|H_Siding|H_Concrete)/;
const glassMats = [];
function makeMaterial(def, name) {
  const c = def?.c ?? [0.7, 0.7, 0.7];
  const color = new THREE.Color().setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace);
  if (def?.map) color.set(0xffffff);
  const isGlass = /glass/i.test(name);
  const isPV = /^PV_cells/i.test(name);
  const isLED = /LED/.test(name);
  const m = new THREE.MeshStandardMaterial({
    color,
    roughness: isGlass ? 0.08 : isPV ? 0.28 : THREE.MathUtils.clamp(def?.r ?? 0.9, 0.35, 1),
    metalness: isGlass ? 0.2 : isPV ? 0.35 : def?.m ?? 0,
    side: THREE.DoubleSide,
  });
  if (def?.map) m.map = loadTex(def);
  if (isGlass) {
    m.transparent = true; m.opacity = 0.82; m.envMapIntensity = 2.2; m.color.multiplyScalar(0.6);
    m.emissive.set('#ffb35c'); m.emissiveIntensity = 0; glassMats.push(m);
  }
  if (isPV) m.envMapIntensity = 1.8;
  if (isLED) { m.emissive.copy(color); m.emissiveIntensity = 0.8; }
  if (OVERLAY.test(name)) { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -4; }
  else if (BASE.test(name)) { m.polygonOffset = true; m.polygonOffsetFactor = 1; m.polygonOffsetUnits = 2; }
  return m;
}

/* ---------- yükleme ---------- */
const TOPIC = Object.fromEntries(TOPICS.map((x, i) => [x.key, { ...x, i }]));
const root = new THREE.Group();
scene.add(root);
const pickables = [];
const draco = new DRACOLoader().setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/gltf/');
const loader = new GLTFLoader().setDRACOLoader(draco);
const matsP = fetch('assets/materials.json').then((r) => r.json());
const glbP = new Promise((res, rej) => loader.load('assets/house.glb', res, (e) => {
  const p = e.total ? e.loaded / e.total : Math.min(0.95, e.loaded / 7e5);
  $('ldBar').style.width = p * 100 + '%';
}, rej));
let ready = false;
Promise.all([matsP, glbP]).then(([raw, gltf]) => {
  const mats = {};
  for (const n in raw) mats[THREE.PropertyBinding.sanitizeNodeName(n)] = raw[n];
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    const [key, matName] = (o.name || '').split('__');
    const k = HEAT[key] !== undefined ? key : 'ctx';
    const isDoor = key === 'gdoor' || key === 'gdoorup';
    const gs = groupState(k);
    o.geometry.computeBoundingBox();
    o.geometry.computeBoundingSphere();
    o.material = makeMaterial(mats[matName], matName || '');
    // zemin, yol ve çim termal sızıntı ışımasını almaz (yalnız bina yüzeyleri)
    patch(o.material, gs, k === 'ctx' || k === 'trees');
    o.castShadow = !o.material.transparent;
    o.receiveShadow = true;
    o.userData.key = k;
    o.matrixAutoUpdate = false;
    gs.meshes.push(o);
    if (isDoor) doors[key].push(o); else pickables.push(o);
  });
  setDoor(doorT.target, true);
  root.add(gltf.scene);
  gltf.scene.updateMatrixWorld(true);
  ready = true;
  resize();
  setView(HOME, false);
  setMode(mode, true);
  renderer.compile(scene, camera);
  $('loader').classList.add('done');
  stage.classList.add('ready');
  cue(document.querySelector('.tabs'), 'cue', 2400);
  cue(pinsBox, 'cue', 3200);
}).catch((err) => {
  console.error(err);
  const lp = $('loader').querySelector('p');
  lp.textContent = t('failed');
  lp.insertAdjacentHTML('beforeend', '<br><small style="opacity:.6"></small>');
  lp.querySelector('small').textContent = String(err?.message || err).slice(0, 160);
});

/* ---------- garaj kapısı: kepenk gibi yukarıdan iner ---------- */
const doors = { gdoor: [], gdoorup: [] };
const DOOR_TOP = 2.45;
const doorT = { v: 0, target: 0, from: 0, t0: 0 };   // 0 açık, 1 kapalı
function setDoor(closed, now = false) {
  const tg = closed ? 1 : 0;
  if (now) { doorT.v = doorT.target = tg; applyDoor(); return; }
  if (tg === doorT.target) return;
  doorT.from = doorT.v; doorT.target = tg; doorT.t0 = performance.now();
  invalidate();
}
function applyDoor() {
  const s = Math.max(0.001, doorT.v);
  for (const m of doors.gdoor) { m.visible = doorT.v > 0.01; m.scale.y = s; m.position.y = DOOR_TOP * (1 - s); m.updateMatrix(); }
  for (const m of doors.gdoorup) m.visible = doorT.v < 0.99;
  renderer.shadowMap.needsUpdate = true;
}
function stepDoor(now) {
  const k = Math.min(1, (now - doorT.t0) / 1100);
  doorT.v = THREE.MathUtils.lerp(doorT.from, doorT.target, ease(k));
  if (k >= 1) doorT.v = doorT.target;
  applyDoor();
}

/* ---------- kamera ---------- */
const HOME = { target: [-1, 2.2, 0.5], dir: [-0.62, 0.5, 0.72], dist: 45 };
const v3 = (a) => new THREE.Vector3(...a);
function viewFor(view) {
  const target = v3(view.target);
  const w = glBox.clientWidth || 1, h = glBox.clientHeight || 1;
  const free = isMobile() ? w : w - panel.offsetWidth - 40;
  const k = THREE.MathUtils.clamp(1.45 / (free / h), 0.9, 2.2);
  return { target, pos: target.clone().add(v3(view.dir).normalize().multiplyScalar(view.dist * k)) };
}
let fly = null;
function setView(view, animate = true) {
  const { target, pos } = viewFor(view);
  if (!animate) { camera.position.copy(pos); controls.target.copy(target); controls.update(); invalidate(true); return; }
  const s0 = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
  const s1 = new THREE.Spherical().setFromVector3(pos.clone().sub(target));
  let dt = s1.theta - s0.theta;
  dt = Math.atan2(Math.sin(dt), Math.cos(dt));
  fly = { t0: performance.now(), dur: (1.1 + Math.min(0.6, Math.abs(dt) * 0.25)) * 1000, a: controls.target.clone(), b: target, s0, s1, dt };
  controls.enabled = false;
}
const _s = new THREE.Spherical();
// Ev döndürülebilir: açılışta kamera sağa-sola kısa bir salınım yapar; dokunulunca hemen durur.
let swing = null;
function swingCam(delay = 0) { if (!calm()) swing = { start: performance.now() + delay, base: null }; }
function stepSwing(now) {
  if (now < swing.start) return;
  if (!swing.base) { swing.base = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)); controls.enabled = false; }
  const k = Math.min(1, (now - swing.start) / 2600);
  _s.copy(swing.base);
  _s.theta += 0.38 * Math.sin(2 * Math.PI * k) * (1 - 0.35 * k);
  camera.position.setFromSpherical(_s).add(controls.target);
  camera.lookAt(controls.target);
  if (k >= 1) endSwing();
  invalidate(true);
}
function endSwing() { if (!swing) return; const had = swing.base; swing = null; if (had) { controls.enabled = true; controls.update(); } }
function stepFly(now) {
  const k = Math.min(1, (now - fly.t0) / fly.dur), e = ease(k);
  controls.target.lerpVectors(fly.a, fly.b, e);
  _s.radius = Math.exp(THREE.MathUtils.lerp(Math.log(fly.s0.radius), Math.log(fly.s1.radius), e));
  _s.theta = fly.s0.theta + fly.dt * e;
  _s.phi = THREE.MathUtils.lerp(fly.s0.phi, fly.s1.phi, e);
  camera.position.setFromSpherical(_s).add(controls.target);
  camera.lookAt(controls.target);
  if (k >= 1) { fly = null; controls.enabled = true; controls.update(); }
  invalidate(true);
}
function zoomBy(f) {
  const off = camera.position.clone().sub(controls.target);
  const d = THREE.MathUtils.clamp(off.length() * f, controls.minDistance, controls.maxDistance);
  setView({ target: controls.target.toArray(), dir: off.normalize().toArray(), dist: d / viewFor({ target: [0, 0, 0], dir: [0, 0, 1], dist: 1 }).pos.length() });
}
$('zIn').onclick = () => zoomBy(0.72);
$('zOut').onclick = () => zoomBy(1.38);
$('zHome').onclick = () => { if (mode === 'house') closeTopic(); setView(HOME); };

// Panel açıkken sahneyi soldaki boş alana kaydır.
function applyOffset() {
  const w = glBox.clientWidth, h = glBox.clientHeight;
  const sx = isMobile() || !panel.offsetWidth ? 0 : Math.max(0, w - panel.offsetLeft) / 2;
  // başlık sahnenin üstünde durur: model başlığın altında kalsın diye görüntüyü aşağı kaydır
  const sy = -(document.querySelector('.scene-top')?.offsetHeight || 0) * (isMobile() ? 0.4 : 0.8);
  camera.setViewOffset(w, h, sx, sy, w, h);
}
function resize() {
  const w = glBox.clientWidth, h = glBox.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  applyOffset();
  invalidate(true);
}
new ResizeObserver(resize).observe(glBox);

/* ---------- güneş ---------- */
const SKY = {
  night: ['#0c1636', '#27305a'], dusk: ['#f39a6a', '#ffd7a3'], day: ['#9fd3f5', '#fff1d6'],
};
const lerpHex = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
// h: Türkiye saati (UTC+3). Ankara (32,9° D) için güneş öğlesi ≈ 12:48.
const DECL = { summer: 23.44, equinox: 0, winter: -23.44 };
const SOLAR_NOON = 12.8;
function sunAt(h, season) {
  const d = (DECL[season] ?? 0) * D2R, lat = 40 * D2R, H = (h - SOLAR_NOON) * 15 * D2R;
  const el = Math.asin(Math.sin(lat) * Math.sin(d) + Math.cos(lat) * Math.cos(d) * Math.cos(H));
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(lat) - Math.tan(d) * Math.cos(lat)) + Math.PI;
  return { el, az, dir: new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)) };
}
let night = 0;
const GREY = ['#aeb6c2', '#dfe2e4'];
// Güneş yalnızca gerçekten değişince yeniden kurulur: cihaz bloğu sürüklemek gibi güneşi oynatmayan güncellemeler
// gölge haritasını (4096²) her karede yeniden çizdirmesin; zayıf ekran kartlarında bu sürücüyü sıfırlatıp 3B görüntüyü düşürüyordu.
let sunKey = '', sunLast = null;
function applySun(h, season, weather = 'sun') {
  const key = h + '|' + season + '|' + weather;
  if (key === sunKey && sunLast) return sunLast;
  sunKey = key;
  const s = sunAt(h, season), elD = s.el / D2R, cloud = WEATHER[weather]?.k ?? 0;
  const dirUp = s.dir.clone();
  if (dirUp.y < 0.05) dirUp.y = 0.05;
  sun.position.copy(sun.target.position).add(dirUp.normalize().multiplyScalar(70));
  const day = smooth(-1, 12, elD);
  sun.intensity = 2.7 * smooth(-1, 8, elD) * (1 - 0.85 * cloud);
  sun.color.set(lerpHex('#ffb070', '#fff3e2', smooth(2, 25, elD)));
  hemi.intensity = 0.28 + 1.07 * smooth(-10, 14, elD);
  hemi.color.set(lerpHex('#5866a8', '#f4f7ff', day));
  scene.environmentIntensity = 0.12 + 0.33 * day;
  night = 1 - smooth(-6, 4, elD);
  for (const m of glassMats) m.emissiveIntensity = night * 1.1;
  let top, bot;
  if (elD < 0) { const k = smooth(-10, 0, elD); top = lerpHex(SKY.night[0], SKY.dusk[0], k * 0.6); bot = lerpHex(SKY.night[1], SKY.dusk[1], k); }
  else { const k = smooth(0, 16, elD); top = lerpHex(SKY.dusk[0], SKY.day[0], k); bot = lerpHex(SKY.dusk[1], SKY.day[1], k); }
  if (cloud) { const k = cloud * 0.8 * smooth(-4, 6, elD); top = lerpHex(top, GREY[0], k); bot = lerpHex(bot, GREY[1], k); }
  stage.parentElement.style.setProperty('--sky-top', top);
  stage.parentElement.style.setProperty('--sky-bot', bot);
  stage.classList.toggle('night', elD < -2 || (night > 0.4));
  renderer.shadowMap.needsUpdate = true;
  invalidate();
  return (sunLast = s);
}

/* ---------- etkin nokta pinleri ---------- */
const pins = {};
const leakMarks = {};
function buildPins() {
  pinsBox.innerHTML = '';
  for (const tp of TOPICS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pin';
    b.style.setProperty('--i', pinsBox.children.length);
    b.innerHTML = icon(tp.icon, 'currentColor', 2.1) + `<span class="lbl">${TT(tp.key).name}</span>`;
    b.setAttribute('aria-label', TT(tp.key).name);
    b.onclick = () => openTopic(tp.key);
    pinsBox.appendChild(b);
    pins[tp.key] = { el: b, p: v3(tp.pin), hid: false };
  }
  for (const lk of LEAKS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'leak';
    b.setAttribute('aria-label', LEAK_TEXT[lang][lk.key].name);
    b.onclick = () => showLeak(lk.key, true);
    pinsBox.appendChild(b);
    leakMarks[lk.key] = { el: b, p: v3(lk.p), hid: false };
  }
  refreshPins();
  placePins();
}
function refreshPins() {
  for (const k in pins) {
    pins[k].el.classList.toggle('done', !!prog.topics[k]);
    pins[k].el.classList.toggle('on', k === active);
    pins[k].el.style.display = mode === 'house' ? '' : 'none';
  }
  LEAKS.forEach((l, i) => { uLeakF.value[i] = prog.leaks[l.key] ? (l.key === lastLeak ? 2 : 1) : 0; });
  invalidate();
  for (const k in leakMarks) {
    leakMarks[k].el.classList.toggle('done', !!prog.leaks[k]);
    leakMarks[k].el.classList.toggle('cur', k === lastLeak);
    leakMarks[k].el.style.display = mode === 'hunt' && prog.leaks[k] ? '' : 'none';
  }
  $('progHouse').textContent = `${Object.keys(prog.topics).length} / ${TOPICS.length} · ${t('found')}`;
}
const _p = new THREE.Vector3();
function placePins() {
  const w = glBox.clientWidth, h = glBox.clientHeight;
  const all = [...Object.values(pins), ...Object.values(leakMarks)];
  for (const pn of all) {
    _p.copy(pn.p).project(camera);
    const x = (_p.x * 0.5 + 0.5) * w, y = (-_p.y * 0.5 + 0.5) * h;
    const off = _p.z > 1 || x < -40 || x > w + 40 || y < -40 || y > h + 40;
    // transform değil translate: hover/basma ölçeği (scale) transform'dan önce uygulanır, konumu da büyütüp pini kaçırıyordu
    pn.el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    pn.el.style.visibility = off ? 'hidden' : '';
    pn.el.classList.toggle('hid', pn.hid);
  }
}
// Pinin önünde bina varsa soluklaştır (hareket bitince, seyrek).
const ray = new THREE.Raycaster();
let occT = 0;
function occlusion(now) {
  if (now - occT < 250 || !ready) return;
  occT = now;
  const list = mode === 'house' ? Object.values(pins) : mode === 'hunt' ? Object.values(leakMarks) : [];
  for (const pn of list) {
    const d = pn.p.distanceTo(camera.position);
    ray.set(camera.position, pn.p.clone().sub(camera.position).normalize());
    ray.far = d - 0.6;
    const hit = ray.intersectObjects(pickables, false).find((x) => !x.object.material.transparent);
    pn.hid = !!hit;
  }
  placePins();
}

/* ---------- modlar ---------- */
let mode = 'house', active = null;
const irTween = { from: 0, to: 0, t0: 0 };
function setMode(m, force = false) {
  if (m === mode && !force) return;
  mode = m;
  document.querySelectorAll('.tab').forEach((b) => b.setAttribute('aria-selected', b.dataset.mode === m));
  stopPlay();
  if (m !== 'house') active = null;
  for (const k in state) { state[k].hiT = 0; state[k].dimT = 0; }
  irTween.from = uIR.value; irTween.to = m === 'hunt' ? 1 : 0; irTween.t0 = performance.now();
  stage.classList.toggle('ir', m === 'hunt');
  if (m !== 'day') dropDock();
  $('irLegend').hidden = m !== 'hunt';
  if (m === 'house') { applySun(13.5, 'summer'); hint.textContent = t('hintHouse'); setDoor(false); }
  if (m === 'day') { const sp = applySun(day.h, day.season, day.weather); hint.textContent = t('dayLead'); setDoor(sp.el < 0); }
  if (m === 'hunt') { applySun(22, 'winter'); hint.textContent = t('huntHint'); setDoor(true); }
  if (extModes[m]) { setDoor(false); extModes[m].enter?.(); }
  hint.hidden = m === 'day' || !!extModes[m];
  renderPanel();
  refreshPins();
  occT = 0;
  if (ready) { applyOffset(); setView(HOME); }
  if (m === 'house') { swingCam(ready ? 1300 : 900); cue(pinsBox, 'cue', 3200); }
  if (!hint.hidden) cue(hint, 'hop', 1200);
  if (!force) hooks.mode.forEach((f) => f(m));
}
document.addEventListener('click', (e) => { const el = e.target.closest('[data-mode]'); if (el) setMode(el.dataset.mode); });
const extModes = {};

function renderPanel() {
  if (mode === 'house') active ? topicPanel(active) : introPanel();
  else if (mode === 'day') dayPanel();
  else if (mode === 'hunt') huntPanel();
  else extModes[mode]?.panel();
  applyOffset();
}
function band(color, ic, title, sub, closable) {
  return `<div class="band c-${color}"><span class="ico">${icon(ic)}</span><div><h3>${title}</h3>${sub ? `<small>${sub}</small>` : ''}</div>${closable ? `<button class="x" type="button" aria-label="${t('close')}">×</button>` : ''}</div>`;
}

/* --- keşfet --- */
function introPanel() {
  panel.className = 'panel';
  // Uzun ve kısa başlıkları yalnızca keşif kartında eşleştir.
  const rows = [
    ['pv', 'roof'], ['heatpump', 'shading'], ['ev', 'trees'],
    ['battery', 'window'], ['grid', 'wall'],
  ];
  const chip = (key) => `<button class="chip ${prog.topics[key] ? 'done' : ''}" data-k="${key}"><i>${icon(TOPIC[key].icon)}</i>${TT(key).name}</button>`;
  panel.innerHTML = band('yellow', 'house', t('pickTitle'), `${Object.keys(prog.topics).length} / ${TOPICS.length} ${t('found')}`) +
    `<div class="pbody"><p>${t('pickText')}</p><div class="topic-rows">${rows.map(row =>
      `<div class="chips">${row.map(chip).join('')}</div>`).join('')}</div></div>`;
  panel.querySelectorAll('.chip').forEach((b) => (b.onclick = () => openTopic(b.dataset.k)));
}
function openTopic(k) {
  if (mode !== 'house') setMode('house');
  active = k;
  prog.seen[k] = true; save();
  for (const g in state) { state[g].hiT = g === k ? 1 : 0; state[g].dimT = g === k ? 0 : 0.28; }
  topicPanel(k);
  refreshPins();
  hint.hidden = true;
  setView({ ...TOPIC[k].view, dist: TOPIC[k].view.dist * 1.3 });
}
function closeTopic() {
  active = null;
  for (const g in state) { state[g].hiT = 0; state[g].dimT = 0; }
  introPanel(); refreshPins(); invalidate();
}
function topicPanel(k) {
  const tp = TOPIC[k], tx = TT(k), done = !!prog.topics[k];
  panel.className = 'panel';
  panel.innerHTML = band(tp.color, tp.icon, tx.name, tx.tag, true) + `<div class="pbody c-${tp.color}">
    <div><h4>${t('short')}</h4><p>${tx.short}</p></div>
    <div><h4>${t('here')}</h4><p>${tx.here}</p></div>
    <div class="fact"><h4>${t('didYou')}</h4><p>${tx.fact}</p></div>
    <div class="quiz"><h4>${t('quiz')}</h4><p class="q">${tx.q}</p>
      <div class="ans"><button type="button" data-a="1">${t('yes')}</button><button type="button" data-a="0">${t('no')}</button></div>
      <div class="res" aria-live="polite"></div></div>
    <div class="pnav"><button class="btn-soft" type="button" data-close>${t('close')}</button><button class="btn-soft" type="button" data-next>${t('next')} →</button></div>
  </div>`;
  const res = panel.querySelector('.res'), btns = panel.querySelectorAll('.ans button');
  const win = (showSt) => {
    btns.forEach((b) => { b.disabled = true; if ((b.dataset.a === '1') === tx.a) b.classList.add('ok'); });
    res.innerHTML = (showSt ? sticker(tp.icon, tp.color) : '') + `<span>${showSt ? t('right') + ' ' : ''}${tx.why}</span>`;
  };
  if (done) win(true);
  btns.forEach((b) => (b.onclick = () => {
    if ((b.dataset.a === '1') === tx.a) {
      if (!prog.topics[k]) { prog.topics[k] = true; save(); award('t-' + k); refreshPins(); }
      win(true);
    } else {
      b.classList.add('bad');
      res.innerHTML = `<span>${t('wrong')}</span>`;
      setTimeout(() => b.classList.remove('bad'), 900);
    }
  }));
  panel.querySelector('.x').onclick = closeTopic;
  panel.querySelector('[data-close]').onclick = () => { closeTopic(); setView(HOME); };
  panel.querySelector('[data-next]').onclick = () => {
    const order = TOPICS.map((x) => x.key), i = order.indexOf(k);
    const rest = [...order.slice(i + 1), ...order.slice(0, i)];
    openTopic(rest.find((x) => !prog.topics[x]) ?? rest[0]);
  };
  panel.scrollTop = 0;
}

/* --- bir gün: enerji simülasyonu ---
   Gerçekçi ölçek: ~10 kWp çatı (güney 7,4 + doğu 2,6), 10 kWh / 5 kW ev bataryası, her şeyi elektrikli bir ev.
   Güneş: açık gök (Kasten-Young hava kütlesi + Meinel) × hava durumu; performans oranı 0,8.
   Ankara için kontrol: yaz açık gün ≈ 6 kWh/kWp, kış kapalı gün ≈ 1 kWh/kWp (PVGIS / NASA POWER aralığında).
   Saatler Türkiye saati (UTC+3): Ankara'da güneş öğlesi ≈ 12:48. */
const SEASONS = ['summer', 'equinox', 'winter'];
const WEATHERS = ['sun', 'part', 'cloud'];
const WEATHER = { sun: { b: 1, d: 1, k: 0 }, part: { b: 0.55, d: 1.5, k: 0.4 }, cloud: { b: 0.04, d: 2.2, k: 0.9 } };
const W_DEFAULT = { summer: 'sun', equinox: 'part', winter: 'cloud' };
// Cihazlar: güç (kW), süre (saat), varsayılan başlangıç saati
const DEVICES = [
  { key: 'car', icon: 'car', kw: 3.6, dur: 2.5, start: 18.5, color: '#16a596', name: 'dCar' },
  { key: 'wash', icon: 'wash', kw: 1.2, dur: 1.5, start: 19, color: '#5bb8f0', name: 'dWash' },
  { key: 'dish', icon: 'dish', kw: 1.0, dur: 2, start: 21, color: '#ff6f91', name: 'dDish' },
  { key: 'oven', icon: 'oven', kw: 2.0, dur: 1, start: 17.75, color: '#ff8a3d', name: 'dOven' },
];
const DEV_DEFAULT = Object.fromEntries(DEVICES.map((d) => [d.key, d.start]));
const day = { h: 9, season: 'summer', weather: 'sun', playing: false, dev: { ...DEV_DEFAULT }, off: {} };
const DT = 0.25;
// Ev yükü (kW): buzdolabı/modem/bekleme + yemek, ışık, TV + mevsime göre serinletme ya da ısı pompası
function houseLoad(h, season) {
  let p = 0.3;
  if (h >= 6.5 && h < 8.5) p += 0.6;
  if (h >= 12 && h < 13.5) p += 0.3;
  if (h >= 18 && h < 22.5) p += 0.55;              // LED ışıklar, TV
  else if (h >= 22.5 && h < 23.5) p += 0.25;
  if (season === 'summer') p += h >= 13 && h < 19 ? 1.0 : h >= 19 && h < 22 ? 0.35 : 0;   // yalıtımlı evde serinletme
  else if (season === 'equinox') p += h >= 6 && h < 9 ? 0.6 : h >= 18 && h < 23 ? 0.3 : 0;
  else p += h < 6 ? 0.8 : h < 9 ? 1.5 : h < 16 ? 0.5 : h < 23 ? 1.2 : 0.8;   // ısı pompası ≈ 22 kWh/gün
  return p;
}
// Paneller: güney yüzü (ana çatı + sundurma) ve doğu yüzü (garaj). Normaller three.js koordinatında.
const ARRAYS = [
  { key: 'south', kwp: 7.4, n: new THREE.Vector3(0, Math.cos(35 * D2R), Math.sin(35 * D2R)) },
  { key: 'east', kwp: 2.6, n: new THREE.Vector3(Math.sin(30 * D2R), Math.cos(30 * D2R), 0) },
];
function pvParts(h, season, weather = 'sun') {
  const s = sunAt(h, season);
  if (s.el <= 0) return [0, 0];
  const elD = s.el / D2R, w = WEATHER[weather];
  const am = 1 / (Math.sin(s.el) + 0.50572 * Math.pow(elD + 6.07995, -1.6364));
  const dni = 1.353 * Math.pow(0.7, Math.pow(am, 0.678));
  return ARRAYS.map((r) => r.kwp * 0.8 * (dni * w.b * Math.max(0, s.dir.dot(r.n)) + 0.1 * dni * w.d * (1 + r.n.y) / 2));
}
// Ev bataryası 13,5 kWh (yaygın ev bataryası boyu). Arabayı şarj etmez: evin akşamı ve gecesi için saklanır.
const CAP = 13.5, PMAX = 5, SOCMIN = 1;
// Saf simülasyon: iki gün koşar, ikinci gün (bataryanın oturmuş hâli) gösterilir.
const simMemo = new Map();
function simRun(o) {
  const key = JSON.stringify([o.season, o.weather, o.dev, o.off]);
  if (simMemo.has(key)) return simMemo.get(key);
  const N = 24 / DT;
  let soc = CAP / 2, res;
  for (let pass = 0; pass < 2; pass++) {
    const steps = [], tot = { pv: 0, use: 0, imp: 0, exp: 0 };
    let devE = 0, devSunE = 0;
    for (let i = 0; i < N; i++) {
      const h = i * DT, pv = pvParts(h, o.season, o.weather).reduce((a, b) => a + b, 0), base = houseLoad(h, o.season);
      const dev = {};
      let devSum = 0;
      for (const d of DEVICES) {
        const st = o.dev[d.key], on = !o.off?.[d.key] && h >= st && h < st + d.dur - 1e-6;
        dev[d.key] = on ? d.kw : 0; devSum += dev[d.key];
      }
      const car = dev.car, need = base + devSum, home = need - car;
      const direct = Math.min(pv, need);
      let surplus = pv - direct, deficit = need - direct, charge = 0, dis = 0;
      const homeDef = Math.max(0, home - Math.min(pv, home));   // güneş önce eve, sonra arabaya
      if (surplus > 0) { charge = Math.min(surplus, PMAX, (CAP - soc) / DT); soc += charge * DT; surplus -= charge; }
      if (homeDef > 0) { dis = Math.min(homeDef, PMAX, Math.max(0, soc - SOCMIN) / DT); soc -= dis * DT; deficit -= dis; }
      steps.push({ h, pv, base, home, car, dev, need, direct, charge, dis, exp: surplus, imp: deficit, soc });
      tot.pv += pv * DT; tot.use += need * DT; tot.imp += deficit * DT; tot.exp += surplus * DT;
      if (need > 0) { devE += devSum * DT; devSunE += devSum * (direct / need) * DT; }
    }
    steps.push({ ...steps[0], h: 24, soc });
    tot.self = tot.use > 0 ? 1 - tot.imp / tot.use : 0;
    res = { steps, tot, devShare: devE > 0 ? devSunE / devE : 0 };
  }
  res.peak = Math.max(...res.steps.map((s) => s.pv));
  res.maxY = Math.max(res.peak, ...res.steps.map((s) => s.need), 1);
  // en fazla 128 sonuç tutulur (en eskisi atılır): eskiden 4000 sonuç birikip onlarca MB bellek tutuyordu
  if (simMemo.size >= 128) simMemo.delete(simMemo.keys().next().value);
  simMemo.set(key, res);
  return res;
}
const simulate = () => simRun(day);
const stepAt = (h) => simulate().steps[Math.round(h / DT)];
const devOn = (d, h) => { const s = day.dev[d.key]; return !day.off[d.key] && h >= s && h < s + d.dur - 1e-6; };
function sunTimes(season) {
  const d = (DECL[season] ?? 0) * D2R, lat = 40 * D2R;
  const H = Math.acos(THREE.MathUtils.clamp(-Math.tan(lat) * Math.tan(d), -1, 1)) / D2R / 15;
  return [SOLAR_NOON - H, SOLAR_NOON + H];
}
const fmt = (x) => (Math.round(x * 10) / 10).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB', { minimumFractionDigits: 1 });
const fmt0 = (x) => Math.round(x).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB');
const hhmm = (h) => { const m = Math.round(h * 60); return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const pct = (x) => (lang === 'tr' ? `%${Math.round(x * 100)}` : `${Math.round(x * 100)}%`);

/* akış şeması: oklar elektriğin yönünü gösterir */
const FN = { sun: [48, 42], pv: [180, 42], grid: [312, 42], house: [180, 146], car: [56, 236], bat: [304, 236] };
const NODES = [['sun', 'sun', '#ffc83d', 'nSun', 'tipSun'], ['pv', 'panel', '#cfd6f5', 'nPV', 'tipPV'], ['grid', 'cabinet', '#e3ddd0', 'nGrid', 'tipGrid'],
  ['house', 'house', '#ffe1cc', 'nHouse', 'tipHouse'], ['car', 'car', '#d3f1ec', 'nCar', 'tipCar'], ['bat', 'battery', '#e6f4d2', 'nBat', 'tipBat']];
function flowSVG() {
  const line = (a, b, id) => {
    const d = `M${FN[a][0]} ${FN[a][1]} L${FN[b][0]} ${FN[b][1]}`;
    return `<path class="ln" d="${d}"/><g class="fl" id="${id}">${[0, 1, 2].map(() =>
      `<path class="ar" d="M-5 -6 L3 0 L-5 6" style="offset-path: path('${d}')"/>`).join('')}</g>`;
  };
  const node = ([k, ic, color, label], i) => `<g class="nd" id="n-${k}" data-k="${k}" style="--i:${i}" tabindex="0" role="button" aria-label="${t(label)}">
    <circle cx="${FN[k][0]}" cy="${FN[k][1]}" r="27" fill="${color}"/>
    <g class="ic" transform="translate(${FN[k][0] - 13} ${FN[k][1] - 13}) scale(1.08)">${icon(ic).replace('<svg ', '<svg width="24" height="24" ')}</g>
    <text x="${FN[k][0]}" y="${FN[k][1] + 44}">${t(label)}</text><text class="v" x="${FN[k][0]}" y="${FN[k][1] + 59}"></text></g>`;
  return `<div class="flowbox"><svg class="flow" viewBox="0 0 360 304" role="img" aria-label="${t('dayTitle')}">
    ${line('sun', 'pv', 'f-sun')}${line('pv', 'house', 'f-pv')}${line('house', 'grid', 'f-grid')}${line('house', 'car', 'f-car')}${line('house', 'bat', 'f-bat')}
    ${NODES.map(node).join('')}
  </svg><div class="tip" id="fTip" role="tooltip" hidden></div></div>`;
}
function setFlow(id, p, color, reverse) {
  const g = panel.querySelector('#' + id);
  if (!g) return;
  const on = p > 0.04;
  g.style.opacity = on ? 1 : 0;
  const dur = THREE.MathUtils.clamp(2.2 / Math.max(p, 0.05), 0.6, 4);
  const key = `${dur.toFixed(1)}|${reverse}|${color}`;
  if (g.dataset.key === key) return;
  g.dataset.key = key;
  g.querySelectorAll('.ar').forEach((a, i) => {
    a.style.stroke = color;
    a.style.animationDuration = dur + 's';
    a.style.animationDelay = -(i * dur) / 3 + 's';
    a.style.animationDirection = reverse ? 'reverse' : 'normal';
    a.style.offsetRotate = reverse ? 'auto 180deg' : 'auto';
  });
}
function bindTips() {
  const box = panel.querySelector('.flowbox'), tip = $('fTip'), svg = box.querySelector('svg');
  let pinned = null;
  const show = (k) => {
    const n = NODES.find((x) => x[0] === k);
    tip.textContent = t(n[4]);
    tip.hidden = false;
    const sc = svg.clientWidth / 360;
    const x = FN[k][0] * sc, y = FN[k][1] * sc;
    tip.style.left = THREE.MathUtils.clamp(x, 110, box.clientWidth - 110) + 'px';
    tip.style.top = y - 34 * sc + 'px';
    box.querySelectorAll('.nd').forEach((g) => g.classList.toggle('on', g.dataset.k === k));
  };
  const hide = () => { if (pinned) return; tip.hidden = true; box.querySelectorAll('.nd').forEach((g) => g.classList.remove('on')); };
  box.querySelectorAll('.nd').forEach((g) => {
    g.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(g.dataset.k); });
    g.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hide(); });
    g.addEventListener('focus', () => show(g.dataset.k));
    g.addEventListener('blur', () => { pinned = null; hide(); });
    g.addEventListener('click', () => { pinned = pinned === g.dataset.k ? null : g.dataset.k; pinned ? show(pinned) : hide(); });
  });
}

/* gün grafiği + cihaz şeritleri (aynı saat ekseni) */
// Grafik gerçek piksel ölçüsünde çizilir (viewBox = kutunun boyu). Eskiden 300×104'lük çizim
// preserveAspectRatio="none" ile yatayda gerilip çizgiler non-scaling-stroke ile çiziliyordu; bu ikili,
// bazı ekran kartlarında Chrome'un çizim motorunu (Skia) belirli bir eğri biçiminde çökertiyordu
// (araba 13:15'e gelince ekran beyazlayıp 3B görüntü düşüyordu).
let CW = 300, CH = 104;
function chartSize() {
  const svg = document.querySelector('.daychart svg');
  if (svg && svg.clientWidth > 0) { CW = Math.round(svg.clientWidth); CH = Math.round(svg.clientHeight) || CH; }
}
const chartRO = new ResizeObserver(() => {
  const svg = document.querySelector('.daychart svg');
  if (!svg || mode !== 'day') return;
  if (Math.round(svg.clientWidth) !== CW || Math.round(svg.clientHeight) !== CH) { redrawChart(); updateDay(); }
});
function chartSVG() {
  chartSize();
  const sm = simulate(), X = (h) => (h / 24) * CW, Y = (v) => CH - 4 - (v / sm.maxY) * (CH - 16);
  const st = sm.steps;
  // Alanlar sade biçimde çizilir: yalnızca sıfırın üstündeki tümsekler, her biri ayrı kapalı şekil; yinelenen ve
  // aynı yükseklikte art arda gelen noktalar atılır. Taban boyunca uzanan, neredeyse sıfır kalınlıkta kenarlar
  // bazı ekran kartlarında Chrome'un şekil doldurma kodunu (Skia) çökertip 3B görüntüyü düşürüyordu.
  const base = CH - 4, r1 = (v) => Math.round(v * 10) / 10;
  const clean = (pts) => {
    const a = [];
    for (const p of pts) { const q = [r1(p[0]), r1(p[1])], l = a[a.length - 1]; if (!l || l[0] !== q[0] || l[1] !== q[1]) a.push(q); }
    return a.filter((p, i) => i === 0 || i === a.length - 1 || !(p[1] === a[i - 1][1] && p[1] === a[i + 1][1]));
  };
  const line = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
  const areaOf = (f) => {
    let d = '', run = null;
    st.forEach((s, i) => {
      const x = X(s.h), y = Y(f(s)), up = base - y > 0.6;
      if (up && !run) run = [[i ? X(st[i - 1].h) : x, base]];
      if (up) run.push([x, y]);
      else if (run) { run.push([x, base]); const c = clean(run); if (c.length > 2) d += line(c) + ' Z '; run = null; }
    });
    if (run) { run.push([X(st[st.length - 1].h), base]); const c = clean(run); if (c.length > 2) d += line(c) + ' Z'; }
    return d.trim();
  };
  const use = line(clean(st.map((s) => [X(s.h), Y(s.need)])));
  const grid = [6, 12, 18].map((h) => `<line x1="${X(h)}" x2="${X(h)}" y1="0" y2="${CH - 4}" class="gl"/>`).join('');
  const [rise, set] = sunTimes(day.season);
  const sunL = [rise, set].map((h) => `<line class="sunl" x1="${X(h)}" x2="${X(h)}" y1="0" y2="${CH - 4}"/>`).join('');
  return `<svg class="chart" viewBox="0 0 ${CW} ${CH}" aria-hidden="true">${grid}
    <path class="pva" d="${areaOf((s) => s.pv)}"/><path class="impa" d="${areaOf((s) => s.imp)}"/>${sunL}
    <path class="use" d="${use}"/><line class="now" id="cNow" x1="0" x2="0" y1="0" y2="${CH - 4}"/></svg>`;
}
function sunMarks() {
  const [rise, set] = sunTimes(day.season);
  return `<span class="sunm rise" style="left:${(rise / 24) * 100}%">${t('sunrise')} ${hhmm(rise)}</span>` +
    `<span class="sunm set" style="left:${(set / 24) * 100}%">${t('sunset')} ${hhmm(set)}</span>`;
}
const TICKS = '<div class="ticks"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>';
const chartBlock = (knob) => `<div class="chartbox daychart"><div class="sunms" id="sunMarks">${sunMarks()}</div>${chartSVG()}${knob ? '<i class="knob" id="dKnob"></i>' : ''}</div>`;
const keyHTML = () => `<div class="plan-key"><span><i class="k-pv"></i>${t('chartPV')}</span><span><i class="k-use"></i>${t('chartUse')}</span><span><i class="k-imp"></i>${t('chartImp')}</span><span><i class="k-sun"></i>${t('chartSun')}</span></div>`;
function planHTML() {
  return `<div class="plan">
    <div class="plan-axis"><span></span>${TICKS}<span></span></div>
    ${DEVICES.map((d) => `<div class="dev" data-d="${d.key}" style="--dc:${d.color}">
      <button type="button" class="dico" aria-pressed="true" title="${t('devToggle')}" aria-label="${t(d.name)}: ${t('devToggle')}">${icon(d.icon)}</button>
      <div class="dmid"><small><b>${t(d.name)}</b> · ${fmt(d.kw)} ${t('kw')} · <span class="dt"></span></small>
        <div class="track" role="slider" tabindex="0" aria-label="${t(d.name)}" aria-valuemin="0" aria-valuemax="24"><i class="blk"></i></div></div>
      <button type="button" class="now-btn">${t('devNow')}</button></div>`).join('')}
    <div class="share"><b>${t('devSun')}: <span id="dDev"></span></b><div class="bar"><i id="dDevBar"></i></div></div>
  </div>`;
}
function bindPlan() {
  panel.querySelectorAll('.dev').forEach((row) => {
    const d = DEVICES.find((x) => x.key === row.dataset.d), tr = row.querySelector('.track');
    const setAt = (clientX) => {
      const r = tr.getBoundingClientRect();
      const h = ((clientX - r.left) / r.width) * 24 - d.dur / 2;
      setDev(d, h);
    };
    tr.addEventListener('pointerdown', (e) => { if (day.off[d.key]) return; tr.setPointerCapture(e.pointerId); setAt(e.clientX); });
    tr.addEventListener('pointermove', (e) => { if (tr.hasPointerCapture(e.pointerId)) setAt(e.clientX); });
    tr.addEventListener('keydown', (e) => {
      const k = { ArrowLeft: -0.25, ArrowRight: 0.25, ArrowDown: -1, ArrowUp: 1 }[e.key];
      if (k && !day.off[d.key]) { e.preventDefault(); setDev(d, day.dev[d.key] + k); }
    });
    row.querySelector('.now-btn').onclick = () => { if (day.off[d.key]) toggleDev(d, true); setDev(d, day.h, true); };
    row.querySelector('.dico').onclick = () => toggleDev(d);
  });
}
function redrawChart() {
  const c = document.querySelector('.daychart svg');
  if (c) c.outerHTML = chartSVG();
  const m = $('sunMarks');
  if (m) m.innerHTML = sunMarks();
}
function setDev(d, h, force) {
  h = THREE.MathUtils.clamp(Math.round(h * 4) / 4, 0, 24 - d.dur);
  if (h === day.dev[d.key] && !force) return;
  day.dev[d.key] = h;
  redrawChart();
  updateDay();
}
function toggleDev(d, on = !!day.off[d.key]) {
  if (on) delete day.off[d.key]; else day.off[d.key] = true;
  redrawChart();
  updateDay();
}
function setSeason(s, weather) {
  day.season = s;
  day.weather = weather ?? W_DEFAULT[s];
  redrawChart();
  updateDay();
}
/* Gün paneli: saat, grafik ve mevsim sahnenin altındaki zaman çubuğunda; sağda üst üste binmiş üç kart
   (Şimdi / Planla / Görevler). Arkadaki karta gelince öne doğru aralanır, tıklayınca öne gelir. */
const DTABS = [['now', 'tabNow'], ['plan', 'tabPlan'], ['goals', 'tabGoals']];
const DCARD = { now: ['teal', 'sun'], plan: ['orange', 'plug'], goals: ['yellow', 'target'] };
day.tab = 'now';
function layDeck(peek) {
  const order = [day.tab, ...DTABS.map((d) => d[0]).filter((k) => k !== day.tab)];
  const pd = peek ? order.indexOf(peek) : -1;
  panel.querySelectorAll('.dcard').forEach((c) => {
    const d = order.indexOf(c.dataset.card);
    c.style.setProperty('--d', d);
    c.style.setProperty('--lift', pd > 0 && d === pd ? '-18px' : pd > 0 && d < pd ? '10px' : '0px');
    c.style.zIndex = 3 - d;
    c.classList.toggle('front', d === 0);
    c.querySelector('.pscroll').inert = d !== 0;
    c.querySelector('.dhead').setAttribute('aria-pressed', d === 0);
  });
}
const seasonSeg = () => `<div class="seg" role="group" aria-label="${t('seasonAria')}">${SEASONS.map((s) => `<button type="button" data-s="${s}">${t(s)}</button>`).join('')}</div>`;
const weatherSeg = () => `<div class="seg" role="group" aria-label="${t('weather')}">${WEATHERS.map((w) => `<button type="button" data-w="${w}">${t('w_' + w)}</button>`).join('')}</div>`;
function dropDock() { $('dock')?.remove(); stage.classList.remove('has-dock'); }
function dayPanel() {
  const panes = {
    now: `<div class="src"><b>${t('nowFrom')}</b>
        <div class="sbar"><i class="s-pv" id="sPV"></i><i class="s-bat" id="sBat"></i><i class="s-grid" id="sGrid"></i></div>
        <div class="skey" id="sKey"></div></div>
      <p class="lbl-sm">${t('flowHelp')}</p>${flowSVG()}`,
    plan: `<div><p class="lbl-sm" style="margin-bottom:10px">${t('devLead')}</p>${planHTML()}</div>${hooks.dayPanel.map((f) => f()).join('')}`,
    goals: `<ul class="missions">${MISSIONS.map((m) => `<li id="ms-${m}"><span class="ck"></span><span>${t(m)}<small></small></span></li>`).join('')}</ul>`,
  };
  panel.className = 'panel daypanel deck gather';
  panel.innerHTML = DTABS.map(([k, l]) => `<section class="dcard" data-card="${k}">
      <button class="dhead c-${DCARD[k][0]}" type="button" data-tab="${k}"><span class="ico">${icon(DCARD[k][1])}</span><span class="tt"><small>${t('dayTitle')}</small><b>${t(l)}</b></span>${k === 'goals' ? '<span class="cnt" id="goalCnt"></span>' : ''}</button>
      <div class="pscroll"><div class="pbody tpane" data-pane="${k}">${panes[k]}</div></div></section>`).join('');
  layDeck();
  requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.remove('gather')));
  dropDock();
  const dock = document.createElement('div');
  dock.className = 'dock';
  dock.id = 'dock';
  dock.innerHTML = `<div class="dl"><div class="clock"><b id="dClock"></b></div><button class="btn" id="dPlay" type="button"></button></div>
      <div class="scrub" id="dScrub" role="slider" tabindex="0" aria-label="${t('dayTitle')}" aria-valuemin="0" aria-valuemax="24">${chartBlock(true)}${TICKS}</div>
      <div class="dr">${seasonSeg()}${weatherSeg()}${keyHTML()}</div>`;
  panel.before(dock);
  stage.classList.add('has-dock');
  // grafik piksel ölçüsünde çizildiği için kutu boyu değişince yeniden çiz
  chartRO.disconnect();
  chartRO.observe(dock.querySelector('.daychart'));
  const sc = $('dScrub');
  const at = (x) => { const r = sc.querySelector('svg').getBoundingClientRect(); day.h = THREE.MathUtils.clamp(Math.round(((x - r.left) / r.width) * 96) / 4, 0, 24); stopPlay(); updateDay(); };
  sc.addEventListener('pointerdown', (e) => { sc.setPointerCapture(e.pointerId); at(e.clientX); });
  sc.addEventListener('pointermove', (e) => { if (sc.hasPointerCapture(e.pointerId)) at(e.clientX); });
  sc.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: -0.25, ArrowRight: 0.25, ArrowDown: -1, ArrowUp: 1 }[e.key];
    if (k) { e.preventDefault(); day.h = THREE.MathUtils.clamp(day.h + k, 0, 24); stopPlay(); updateDay(); }
  });
  $('dPlay').onclick = () => (day.playing ? stopPlay() : startPlay());
  document.querySelectorAll('[data-s]').forEach((b) => (b.onclick = () => setSeason(b.dataset.s)));
  document.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => { day.weather = b.dataset.w; redrawChart(); updateDay(); }));
  panel.querySelectorAll('.dcard').forEach((c) => {
    const k = c.dataset.card;
    c.onclick = () => { if (day.tab === k) return; day.tab = k; layDeck(); c.querySelector('.pscroll').scrollTop = 0; if (k === 'plan') setTimeout(demoDevices, 350); if (k === 'now') setTimeout(() => cue(c.querySelector('.flow'), 'cue', 3200), 350); };
    c.onmouseenter = () => { if (day.tab !== k) layDeck(k); };
    c.onmouseleave = () => layDeck();
  });
  bindTips();
  bindPlan();
  hooks.dayBind.forEach((f) => f());
  updateDay();
  cue(dock, 'cue', 1600);
  setTimeout(demoScrub, 900);
  if (day.tab === 'now') setTimeout(() => cue(panel.querySelector('.flow'), 'cue', 3200), 600);
  if (day.tab === 'plan') setTimeout(demoDevices, 3400);
  setTimeout(() => cue($('dPlay'), 'tap', 2200), 3100);
}
// Planla: cihaz blokları sırayla biraz kayıp yerlerine döner; alttaki grafikte tüketim çizgisi de onlarla oynar.
function demoDevices() {
  if (calm() || mode !== 'day' || day.tab !== 'plan' || demoing || day.playing) return;
  const devs = DEVICES.filter((d) => !day.off[d.key]);
  if (!devs.length) return;
  const h0 = Object.fromEntries(devs.map((d) => [d.key, day.dev[d.key]])), t0 = performance.now(), per = 1100, lag = 380;
  const plan = panel.querySelector('.plan');
  demoing = true;
  cue(plan, 'cue', per + lag * devs.length);
  // Kullanıcı bloğa dokunursa demo, onun hareketi işlenmeden önce (yakalama aşamasında) biter; böylece
  // bekleyen demo karesi eski saatleri geri yazıp çocuğun ilk hareketini silmez.
  let stopped = false;
  const end = () => {
    if (stopped) return;
    stopped = true;
    plan.removeEventListener('pointerdown', end, true);
    plan.removeEventListener('keydown', end, true);
    for (const d of devs) day.dev[d.key] = h0[d.key];
    demoing = false; redrawChart(); updateDay();
  };
  plan.addEventListener('pointerdown', end, true);
  plan.addEventListener('keydown', end, true);
  const step = (now) => {
    if (stopped) return;
    if (mode !== 'day' || day.tab !== 'plan' || !plan.isConnected) return end();
    let live = false;
    devs.forEach((d, i) => {
      const k = THREE.MathUtils.clamp((now - t0 - i * lag) / per, 0, 1);
      if (k < 1) live = true;
      const amp = h0[d.key] + d.dur + 2.5 > 24 ? -2.5 : 2.5;
      day.dev[d.key] = THREE.MathUtils.clamp(Math.round((h0[d.key] + amp * Math.sin(Math.PI * k)) * 4) / 4, 0, 24 - d.dur);
    });
    redrawChart();
    updateDay();
    if (live) requestAnimationFrame(step); else end();
  };
  requestAnimationFrame(step);
}
// Zaman çubuğu: açılışta düğme kendiliğinden biraz ileri gidip geri döner (güneş de onunla hareket eder).
let demoing = false;
function demoScrub() {
  if (calm() || mode !== 'day' || day.playing || demoing || !$('dScrub')) return;
  const h0 = day.h, amp = h0 > 20.5 ? -3 : 3, t0 = performance.now(), kn = $('dKnob');
  demoing = true;
  kn.classList.add('demo');
  let stop = false;
  const end = () => { demoing = false; kn.classList.remove('demo'); };
  $('dScrub').addEventListener('pointerdown', () => { stop = true; }, { once: true });
  const step = (now) => {
    if (stop || mode !== 'day' || day.playing || !kn.isConnected) return end();
    const k = Math.min(1, (now - t0) / 2200);
    day.h = k < 1 ? h0 + amp * Math.sin(Math.PI * k) : h0;
    updateDay();
    if (k < 1) requestAnimationFrame(step); else { end(); updateDay(); }
  };
  requestAnimationFrame(step);
}
function updateDay() {
  if (mode !== 'day') return;
  const s = stepAt(day.h), sm = simulate();
  const sp = applySun(day.h, day.season, day.weather);
  setDoor(sp.el < 0);
  $('dClock').textContent = hhmm(day.h);
  $('dPlay').textContent = day.playing ? '❚❚ ' + t('pause') : '▶ ' + t('play');
  const kn = $('dKnob');
  if (kn) { kn.style.left = (day.h / 24) * 100 + '%'; $('dScrub').setAttribute('aria-valuenow', day.h); $('dScrub').setAttribute('aria-valuetext', hhmm(day.h)); }
  document.querySelectorAll('[data-s]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.s === day.season));
  document.querySelectorAll('[data-w]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.w === day.weather));
  const gc = $('goalCnt');
  if (gc) gc.textContent = `${MISSIONS.filter((m) => prog.missions[m]).length}/${MISSIONS.length}`;
  // akış okları
  const sunC = '#f2a900', gridC = '#7b82a6', batC = '#6fae2a';
  setFlow('f-sun', s.pv, sunC);
  setFlow('f-pv', s.pv, sunC);
  setFlow('f-grid', s.exp > 0.04 ? s.exp : s.imp, s.exp > 0.04 ? sunC : gridC, s.exp <= 0.04);
  setFlow('f-car', s.car, s.car > 0 && s.direct >= s.need * 0.6 ? sunC : s.dis > 0 ? batC : gridC);
  setFlow('f-bat', s.charge > 0.04 ? s.charge : s.dis, s.charge > 0.04 ? sunC : batC, s.charge <= 0.04);
  const val = (k, v) => { const el = panel.querySelector(`#n-${k} .v`); if (el) el.textContent = v; };
  const kw = t('kw');
  val('sun', sp.el > 0 ? `${Math.round(sp.el / D2R)}°` : '—');
  val('pv', `${fmt(s.pv)} ${kw}`);
  val('house', `${fmt(s.home)} ${kw}`);
  val('car', s.car > 0 ? `${fmt(s.car)} ${kw}` : '—');
  val('bat', pct(s.soc / CAP));
  val('grid', s.exp > 0.04 ? `↑ ${fmt(s.exp)} ${kw}` : s.imp > 0.04 ? `↓ ${fmt(s.imp)} ${kw}` : '—');
  // şu an elektrik nereden?
  const fr = s.need > 0 ? [s.direct / s.need, s.dis / s.need, s.imp / s.need] : [0, 0, 0];
  $('sPV').style.width = fr[0] * 100 + '%';
  $('sBat').style.width = fr[1] * 100 + '%';
  $('sGrid').style.width = fr[2] * 100 + '%';
  $('sKey').innerHTML = s.need > 0 ? [['s-pv', 'srcPV', fr[0]], ['s-bat', 'srcBat', fr[1]], ['s-grid', 'srcGrid', fr[2]]]
    .map(([c, k, v]) => `<span class="${v < 0.005 ? 'zero' : ''}"><i class="${c}"></i>${t(k)} <b>${pct(v)}</b></span>`).join('') : t('srcNone');
  // plan
  const cn = $('cNow');
  if (cn) { const x = (day.h / 24) * CW; cn.setAttribute('x1', x); cn.setAttribute('x2', x); }
  panel.querySelectorAll('.dev').forEach((row) => {
    const d = DEVICES.find((x) => x.key === row.dataset.d), st = day.dev[d.key], off = !!day.off[d.key];
    const b = row.querySelector('.blk');
    b.style.left = (st / 24) * 100 + '%';
    b.style.width = (d.dur / 24) * 100 + '%';
    const on = devOn(d, day.h);
    row.classList.toggle('run', on);
    row.classList.toggle('off', off);
    row.querySelector('.dico').setAttribute('aria-pressed', !off);
    row.querySelector('.dt').textContent = off ? t('devOff') : `${hhmm(st)}–${hhmm(st + d.dur)}` + (on ? ` · ${t('devRun')}` : '');
    row.querySelector('.track').setAttribute('aria-valuenow', st);
    row.querySelector('.track').setAttribute('aria-valuetext', `${hhmm(st)}–${hhmm(st + d.dur)}`);
  });
  $('dDev').textContent = pct(sm.devShare);
  $('dDevBar').style.width = sm.devShare * 100 + '%';
  // görevler
  const nOn = DEVICES.filter((d) => !day.off[d.key]).length;
  const ok = {
    m1: s.pv > 0.5 && s.pv >= sm.peak * 0.985,
    m2: (day.h <= 3 || day.h >= 23) && s.pv === 0,
    m3: s.car > 0 && s.direct >= s.need * 0.6,
    m4: day.h >= 18 && s.dis > 0.3,
    m5: day.season === 'winter' && Math.abs(day.h - SOLAR_NOON) <= 1.25,
    m6: nOn >= 3 && sm.devShare >= 0.8,
  };
  for (const m of MISSIONS) {
    if (ok[m] && !prog.missions[m] && !demoing) {
      prog.missions[m] = true; save();
      award('m-' + m);
      $('ms-' + m)?.classList.add('flash');
    }
    const li = $('ms-' + m);
    if (!li) continue;
    li.classList.toggle('ok', !!prog.missions[m]);
    li.querySelector('.ck').textContent = prog.missions[m] ? '✓' : '';
    li.querySelector('small').textContent = prog.missions[m] ? t(m + 'ok') : '';
  }
  if (!demoing) hooks.dayUpdate.forEach((f) => f(s, sm));
}
let playT = 0;
function startPlay() { day.playing = true; if (day.h >= 24) day.h = 0; playT = performance.now(); updateDay(); invalidate(true); }
function stopPlay() { if (!day.playing) return; day.playing = false; if (mode === 'day') updateDay(); }

/* --- ısı kaçağı avı --- */
let lastLeak = null;
const LEAK = Object.fromEntries(LEAKS.map((l) => [l.key, l]));
function huntPanel() {
  const found = LEAKS.filter((l) => prog.leaks[l.key]), n = found.length;
  const lt = lastLeak && LEAK_TEXT[lang][lastLeak];
  panel.className = 'panel';
  panel.innerHTML = band('pink', 'thermo', t('huntTitle'), '') + `<div class="pbody c-pink">
    <p>${t('huntLead')}</p>
    <div class="counter"><b>${n} / ${LEAKS.length}</b><div><span class="lbl-sm">${t('huntCount')}</span>
      <div class="dots">${LEAKS.map((l) => `<i class="${prog.leaks[l.key] ? 'on' : ''}"></i>`).join('')}</div></div></div>
    ${lt ? `<div class="leakcard"><b>${lt.name}</b><span>${lt.why}</span><span class="fix">${t('huntFix')} ${lt.fix}</span></div>` : ''}
    ${n ? `<div><p class="lbl-sm" style="margin-bottom:6px">${t('huntList')}</p><div class="chips">${found.map((l) =>
      `<button class="chip done ${l.key === lastLeak ? 'cur' : ''}" type="button" data-l="${l.key}"><i>${icon('thermo')}</i>${LEAK_TEXT[lang][l.key].name}</button>`).join('')}</div></div>` : ''}
    ${n === LEAKS.length ? `<div class="res" style="display:flex;gap:12px;align-items:center">${sticker('search', 'pink')}<b>${t('huntDone')}</b></div>` : `<p class="lbl-sm">${t('huntHint')}</p>`}
  </div>`;
  panel.querySelector('.st')?.setAttribute('style', 'width:64px;height:64px;flex:none');
  panel.querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => showLeak(b.dataset.l, true)));
}
function showLeak(k, fly) {
  lastLeak = k;
  huntPanel(); refreshPins(); placePins();
  if (fly) { const l = LEAK[k]; setView({ target: l.p, dir: l.n, dist: 12 }); }
}
function foundLeak(k) {
  if (!prog.leaks[k]) {
    prog.leaks[k] = true;
    save();
    if (LEAKS.every((l) => prog.leaks[l.key])) award('h-detective');
  }
  showLeak(k, false);
}

/* ---------- sahnede tıklama ---------- */
const down = { x: 0, y: 0 };
renderer.domElement.addEventListener('pointerdown', (e) => { down.x = e.clientX; down.y = e.clientY; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!ready || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
  const r = renderer.domElement.getBoundingClientRect();
  const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.far = Infinity;
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(pickables, false)[0];
  if (!hit) return;
  if (mode === 'house') {
    const k = hit.object.userData.key;
    if (TOPIC[k]) openTopic(k);
  } else if (mode === 'hunt') {
    // ışımayla aynı biçim: kaçağın parladığı yere dokunmak yeter
    let best = null, bv = 0.25;
    for (const l of LEAKS) {
      const d = hit.point.clone().sub(v3(l.p)), k = l.s || [1, 1, 1];
      const v = Math.exp(-(d.x * d.x * k[0] + d.y * d.y * k[1] + d.z * d.z * k[2]) * 0.8);
      if (v > bv) { bv = v; best = l.key; }
    }
    if (best) foundLeak(best);
  }
});
renderer.domElement.addEventListener('pointermove', (e) => {
  if (!ready || e.buttons || mode !== 'house') return;
  const r = renderer.domElement.getBoundingClientRect();
  ray.far = Infinity;
  ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
  const hit = ray.intersectObjects(pickables, false)[0];
  renderer.domElement.style.cursor = hit && TOPIC[hit.object.userData.key] ? 'pointer' : '';
});

/* ---------- albüm ---------- */
const MST = { m1: ['sun', 'yellow'], m2: ['moon', 'navy'], m3: ['plug', 'teal'], m4: ['battery', 'lime'], m5: ['thermo', 'sky'], m6: ['clock', 'orange'] };
const extraStickers = [];        // eklentilerin çıkartmaları: { id, icon, color, name(), kind() }
function albumItems() {
  return [
    ...TOPICS.map((tp) => ({ id: 't-' + tp.key, on: prog.topics[tp.key], ic: [tp.icon, tp.color], name: TT(tp.key).name, kind: t('stTopic') })),
    ...MISSIONS.map((m) => ({ id: 'm-' + m, on: prog.missions[m], ic: MST[m], name: t(m), kind: t('stMission') })),
    { id: 'h-detective', on: LEAKS.every((l) => prog.leaks[l.key]), ic: ['search', 'pink'], name: t('detective'), kind: t('stHunt') },
    ...extraStickers.map((x) => ({ id: x.id, on: !!prog.extra[x.id], ic: [x.icon, x.color], name: x.name(), kind: x.kind() })),
  ];
}
function renderAlbum() {
  const items = albumItems();
  $('stickers').innerHTML = items.map((x) =>
    `<div class="sticker ${x.on ? '' : 'lock'} ${x.on && fresh.has(x.id) ? 'new' : ''}" data-id="${x.id}" role="button" tabindex="0" title="${t('stGo')}">${sticker(...x.ic)}<small>${x.kind}</small><b>${x.name}</b><span class="st-go">${t('stGo')} →</span></div>`).join('');
  $('albumN').textContent = items.filter((x) => x.on).length;
  $('albumT').textContent = items.length;
  fresh.clear();
  hooks.album.forEach((f) => f(items));
}
// Albümde çıkartmaya tıklayınca: o çıkartmanın kazanıldığı yere götür ve orayı kısa süre parlat.
const stickerGo = {};            // eklentiler: id → () => öğe (yerine götürür, parlatılacak öğeyi döndürür)
function spot(el) {
  if (!el) return;
  const sc = el.closest('.pscroll, .panel');
  if (sc && sc.scrollHeight > sc.clientHeight + 2) {
    const r = el.getBoundingClientRect(), c = sc.getBoundingClientRect();
    sc.scrollTo({ top: sc.scrollTop + r.top - c.top - Math.max(8, (c.height - r.height) / 2), behavior: calm() ? 'auto' : 'smooth' });
  }
  if (isMobile() || !el.closest('.stage')) el.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' });
  el.classList.remove('spot'); void el.offsetWidth; el.classList.add('spot');
  setTimeout(() => el.classList.remove('spot'), 2700);
}
let navigating = false;
async function goSticker(id) {
  navigating = true;
  try { await goStickerTo(id); } finally { navigating = false; }
}
async function goStickerTo(id) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const toStage = async (m) => {
    scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' });
    if (mode !== m) { setMode(m); await wait(700); } else await wait(250);
  };
  if (id.startsWith('t-')) { await toStage('house'); openTopic(id.slice(2)); await wait(500); return spot(panel.querySelector('.quiz') || panel); }
  if (id.startsWith('m-')) { day.tab = 'goals'; if (mode === 'day') layDeck(); await toStage('day'); return spot($('ms-' + id.slice(2))); }
  if (id === 'h-detective') { await toStage('hunt'); return spot(panel.querySelector('.counter') || panel); }
  const f = stickerGo[id] || Object.entries(stickerGo).find(([k]) => k.endsWith('*') && id.startsWith(k.slice(0, -1)))?.[1];
  if (f) { const el = await f(id, { toStage, wait }); spot(el); }
}
$('stickers').addEventListener('click', (e) => { const s = e.target.closest('.sticker'); if (s) goSticker(s.dataset.id); });
$('stickers').addEventListener('keydown', (e) => { const s = e.target.closest('.sticker'); if (s && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); goSticker(s.dataset.id); } });
// Çıkartma kazanıldığında: ekranda belirir, "Çıkartmalar" bağlantısına uçar, albüme eklenir.
let unseen = 0;
const toastQ = [];
let toastBusy = false;
function award(id) {
  if (id.startsWith('x-')) { if (prog.extra[id]) return; prog.extra[id] = true; save(); }
  fresh.add(id);
  renderAlbum();
  const it = albumItems().find((x) => x.id === id);
  if (it) { toastQ.push(it); nextToast(); }
}
function nextToast() {
  if (toastBusy || !toastQ.length) return;
  toastBusy = true;
  const it = toastQ.shift();
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.innerHTML = `<div class="tst">${sticker(...it.ic)}</div><div><small>${t('newSticker')}</small><b>${it.name}</b></div>`;
  document.body.appendChild(el);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const done = () => { el.remove(); bumpBadge(); toastBusy = false; setTimeout(nextToast, 150); };
  setTimeout(() => {
    const target = document.querySelector('.albumlink');
    let tr = target && target.offsetParent ? target.getBoundingClientRect() : null;
    if (tr && (tr.bottom < 0 || tr.top > innerHeight)) tr = null;
    const st = el.querySelector('.tst'), sr = st.getBoundingClientRect();
    el.classList.add('out');
    if (!tr || reduce) { setTimeout(done, 350); return; }
    const fly = st.cloneNode(true);
    fly.className = 'tst fly';
    Object.assign(fly.style, { left: sr.left + 'px', top: sr.top + 'px', width: sr.width + 'px', height: sr.height + 'px' });
    document.body.appendChild(fly);
    const dx = tr.left + tr.width / 2 - (sr.left + sr.width / 2), dy = tr.top + tr.height / 2 - (sr.top + sr.height / 2);
    fly.animate([{ transform: 'translate(0,0) scale(1) rotate(0)' }, { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 60}px) scale(.8) rotate(-12deg)`, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(.25) rotate(8deg)`, opacity: 0.6 }], { duration: 900, easing: 'cubic-bezier(.5,0,.6,1)' })
      .onfinish = () => { fly.remove(); target.classList.remove('bump'); void target.offsetWidth; target.classList.add('bump'); done(); };
  }, 1900);
}
function bumpBadge() {
  unseen++;
  const a = document.querySelector('.albumlink');
  if (!a) return;
  let b = a.querySelector('.badge');
  if (!b) { b = document.createElement('span'); b.className = 'badge'; a.appendChild(b); }
  b.textContent = unseen;
}
new IntersectionObserver((es) => {
  if (es.some((e) => e.isIntersecting)) { unseen = 0; document.querySelector('.albumlink .badge')?.remove(); }
}, { threshold: 0.25 }).observe($('stickers'));
function resetAll() {
  prog = { topics: {}, seen: {}, missions: {}, leaks: {}, extra: {} };
  lastLeak = null; save(); renderAlbum(); refreshPins(); renderPanel();
  hooks.reset.forEach((f) => f());
}
$('resetBtn').onclick = () => { if (confirm(t('resetAsk'))) resetAll(); };
// Yönetici: tüm çıkartmaları tek seferde aç (eklentiler 'win' kancasıyla kendi durumlarını tamamlar).
function winAll() {
  for (const tp of TOPICS) { prog.topics[tp.key] = true; prog.seen[tp.key] = true; }
  for (const m of MISSIONS) prog.missions[m] = true;
  for (const l of LEAKS) prog.leaks[l.key] = true;
  for (const x of extraStickers) prog.extra[x.id] = true;
  save();
  hooks.win.forEach((f) => f());
  renderAlbum(); refreshPins(); renderPanel();
}

/* ---------- eklentiler (js/features.js ile aç/kapat) ----------
   Her eklenti kendi dosyasında, kendi metinleriyle: bir bayrağı false yapmak ya da dosyayı silmek onu tamamen kaldırır. */
const hooks = { dayPanel: [], dayBind: [], dayUpdate: [], album: [], lang: [], reset: [], win: [], mode: [] };
const api = {
  THREE, $, icon, sticker, D2R, SOLAR_NOON, SEASONS, WEATHERS, DEVICES, DEV_DEFAULT, ARRAYS, CAP, panel, stage,
  get lang() { return lang; }, get prog() { return prog; }, get mode() { return mode; }, get navigating() { return navigating; }, day,
  t, fmt, fmt0, pct, hhmm, band, save, award, has: (id) => !!prog.extra[id],
  addStrings(s) { for (const l in s) Object.assign(UI[l], s[l]); },
  addSticker(x) { extraStickers.push(x); renderAlbum(); },
  addMode(key, def) { extModes[key] = def; },
  hook(name, f) { hooks[name].push(f); },
  openTopic: (k) => openTopic(k),
  albumItems, simRun, pvParts, sunAt, sunTimes, applySun, setView, setMode, setSeason, renderPanel, updateDay, redrawChart,
  setDay(o) { Object.assign(day, o); },
  cue, demoRange, calm,
  invalidate,
  TOPICS, MISSIONS, LEAKS, renderAlbum, refreshPins, resetAll, winAll, swingCam, HOME,
  closeTopic: () => closeTopic(), FEATURES,
  // albüm tıklaması: id (ya da 'önek*') için yönlendirici; gün paneli kartını değiştir
  stickerGo(id, f) { stickerGo[id] = f; }, spot,
  dayTab(k) { day.tab = k; if (mode === 'day') { layDeck(); const c = panel.querySelector(`.dcard[data-card="${k}"] .pscroll`); if (c) c.scrollTop = 0; } },
};
for (const [k, on] of Object.entries(FEATURES)) {
  if (!on) continue;
  import(`./feat-${k}.js`).then((m) => { m.default(api); if (mode === 'day' || extModes[mode]) renderPanel(); })
    .catch((e) => console.warn('eklenti yüklenemedi:', k, e));
}

/* ---------- çizim döngüsü ---------- */
let dirty = true, moving = 0;
// Ekran kartı 3B bağlamı düşürürse (sürücü sıfırlaması): geri gelmesini bekle, gelmezse sayfayı sessizce yenile.
let glLost = false, glLostT = 0;
renderer.domElement.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  glLost = true;
  console.warn('WebGL bağlamı kayboldu, geri bekleniyor. GPU:', gpuName || '?');
  clearTimeout(glLostT);
  // en fazla dakikada bir yenile (sürücü sürekli düşüyorsa döngüye girmesin)
  const last = +sessionStorage.getItem('solarpes-kids-glreload') || 0;
  glLostT = setTimeout(() => { if (glLost && Date.now() - last > 60000) { sessionStorage.setItem('solarpes-kids-glreload', Date.now()); location.reload(); } }, 3000);
});
renderer.domElement.addEventListener('webglcontextrestored', () => {
  glLost = false;
  clearTimeout(glLostT);
  envTarget.dispose(); envTarget = createEnvironment(); scene.environment = envTarget.texture;
  renderer.shadowMap.needsUpdate = true;
  invalidate(true);
});
function invalidate(move) { dirty = true; if (move) moving = performance.now(); }
function frame(now) {
  requestAnimationFrame(frame);
  if (fly) stepFly(now);
  else if (swing) stepSwing(now);
  if (doorT.v !== doorT.target) { stepDoor(now); invalidate(); }
  const changed = controls.enabled && controls.update();
  if (changed) moving = now;
  // vurgu yumuşak geçişleri
  let anim = false;
  for (const k in state) {
    const gs = state[k];
    for (const [u, tg] of [[gs.hi, gs.hiT], [gs.dim, gs.dimT]]) {
      if (Math.abs(u.value - tg) > 0.002) { u.value += (tg - u.value) * 0.12; anim = true; } else u.value = tg;
    }
  }
  if (active && state[active]) { state[active].hi.value = 0.75 + 0.25 * Math.sin(now / 300); anim = true; }
  if (uIR.value !== irTween.to) {
    const k = Math.min(1, (now - irTween.t0) / 700);
    uIR.value = THREE.MathUtils.lerp(irTween.from, irTween.to, ease(k));
    anim = true;
  }
  if (day.playing && mode === 'day') {
    day.h = Math.min(24, day.h + (now - playT) / 1000 * 1.6);
    playT = now;
    if (day.h >= 24) day.playing = false;
    updateDay();
    anim = true;
  }
  if (!dirty && !anim) { if (now - moving < 400) occlusion(now); return; }
  dirty = false;
  if (glLost) return;
  renderer.render(scene, camera);
  placePins();
  if (now - moving > 150) occlusion(now);
}

/* ---------- başlat ---------- */
applyStatic();
buildPins();
renderAlbum();
setMode('house', true);
requestAnimationFrame(frame);
