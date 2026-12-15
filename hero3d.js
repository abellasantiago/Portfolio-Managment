/* ==========================================================================
   Hero 3D (Three.js): numbers as terrain. Data peaks breathe slowly and the
   cursor lifts the ground where it points.
   ========================================================================== */
import * as THREE from 'three';

const root = document.documentElement;
const hero = document.querySelector('.hero');
const stage = document.querySelector('.hero-stage');
const canvas = stage && stage.querySelector('.hero-canvas');
const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const x = clamp((v - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const easeOut = p => 1 - Math.pow(1 - clamp(p, 0, 1), 3);
const isSmall = () => innerWidth < 961;
// Portrait screens need the camera further back to keep the subject whole.
const fit = camera => isSmall() ? clamp(1.05 / camera.aspect, 1, 2.3) : 1;
const isDark = () => root.getAttribute('data-theme') !== 'light';

function webglAvailable() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch (e) { return false; }
}

if (stage && canvas && webglAvailable()) start();
else root.classList.add('no-webgl');

function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 120);
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, sx: -1e4, sy: -1e4, inside: false };
  const colors = {};
  const glow = makeGlowTexture();
  let W = 1, H = 1;

  function readColors() {
    const cs = getComputedStyle(root);
    for (const k of ['bg', 'hero-line', 'hero-accent', 'lamp', 'ink', 'muted']) colors[k] = new THREE.Color(cs.getPropertyValue('--' + k).trim() || '#888');
    scene.fog = new THREE.Fog(colors.bg, 12, 30);
    applyFog();
  }
  // Fog follows the camera distance, so far cameras (phones) do not wash the scene out.
  function applyFog() {
    if (!scene.fog) return;
    const d = camera.position.length() || 15;
    scene.fog.near = d * .72; scene.fog.far = d * 1.75;
  }
  readColors();

  const ctx = { scene, camera, colors, pointer, glow, size: () => [W, H] };
  const current = Relieve(ctx);
  let t = 0, last = performance.now(), raf = 0, visible = true;
  const paused = () => reduceMQ.matches || root.classList.contains('motion-paused');

  function resize() {
    W = Math.max(1, stage.clientWidth); H = Math.max(1, stage.clientHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isSmall() ? 1.5 : 1.75));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // Push the subject to the right on wide screens, so the name keeps the left.
    // On phones the subject sits in the upper part, above the name.
    if (isSmall()) camera.setViewOffset(W, H, 0, H * .25, W, H);
    else camera.setViewOffset(W, H, -W * .2, 0, W, H);
    camera.updateProjectionMatrix();
    current.resize(W, H);
    applyFog();
  }

  function frame(now) {
    raf = 0;
    const dt = clamp((now - last) / 1000, 0, .05); last = now;
    if (!paused()) t += dt;
    if (!finePointer) { pointer.tx = Math.sin(t * .23) * .45; pointer.ty = Math.cos(t * .17) * .2; }
    const k = paused() ? 1 : 1 - Math.pow(.0016, dt);
    pointer.x += (pointer.tx - pointer.x) * k; pointer.y += (pointer.ty - pointer.y) * k;
    const r = hero.getBoundingClientRect();
    const scroll = clamp(-r.top / Math.max(1, r.height), 0, 1);
    current.update(t, dt, scroll);
    renderer.render(scene, camera);
    if (visible && !document.hidden && !paused()) raf = requestAnimationFrame(frame);
  }
  function kick(force) {
    if (raf) return;
    if (!force && !visible) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  addEventListener('pointermove', e => {
    const r = stage.getBoundingClientRect();
    pointer.sx = e.clientX - r.left; pointer.sy = e.clientY - r.top;
    pointer.inside = pointer.sx >= 0 && pointer.sy >= 0 && pointer.sx <= r.width && pointer.sy <= r.height;
    pointer.tx = clamp(pointer.sx / r.width * 2 - 1, -1, 1);
    pointer.ty = clamp(pointer.sy / r.height * 2 - 1, -1, 1);
    if (paused()) kick();
  }, { passive: true });
  document.addEventListener('pointerleave', () => { pointer.inside = false; pointer.sx = pointer.sy = -1e4; });

  new ResizeObserver(() => { resize(); kick(true); }).observe(stage);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) kick(); }).observe(stage);
  document.addEventListener('visibilitychange', () => kick());
  reduceMQ.addEventListener('change', () => kick(true));
  new MutationObserver(muts => {
    if (muts.some(m => m.attributeName === 'data-theme')) { readColors(); current.setColors(); }
    kick(true);
  }).observe(root, { attributes: true, attributeFilter: ['data-theme', 'class'] });

  t = paused() ? 30 : 0; // without motion, show the finished state
  try { localStorage.removeItem('sa-hero'); } catch (e) { /* optional */ }
  resize();
  kick(true);
  requestAnimationFrame(() => root.classList.add('hero-3d-ready'));
}

/* ---------------- Helpers ---------------- */
function makeGlowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.22, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
function disposeGroup(scene, group) {
  scene.remove(group);
  group.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose());
  });
}

/* ==========================================================================
   Relieve — numbers as terrain
   ========================================================================== */
function Relieve(ctx) {
  const { scene, camera, colors, pointer, glow } = ctx;
  const small = isSmall();
  const LINES = small ? 36 : 56, SEG = small ? 100 : 160, WIDTH = 17, DEPTH = 12;
  const group = new THREE.Group(); scene.add(group);
  const count = LINES * SEG;
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
  const idx = [];
  for (let l = 0; l < LINES; l++) {
    const z = -DEPTH / 2 + l / (LINES - 1) * DEPTH;
    for (let s = 0; s < SEG; s++) {
      const i = l * SEG + s;
      pos[i * 3] = -WIDTH / 2 + s / (SEG - 1) * WIDTH; pos[i * 3 + 2] = z;
      if (s < SEG - 1) idx.push(i, i + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setIndex(idx);
  const mat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .95 });
  const lines = new THREE.LineSegments(geo, mat);
  group.add(lines);

  // Data peaks: a few named highs that breathe.
  const peaks = [
    { x: 2.6, z: -1.2, h: 1.55, r: 1.5, ph: 0 },
    { x: 5.4, z: 1.8, h: 1.05, r: 1.2, ph: 1.7 },
    { x: -.8, z: -3.6, h: 1.2, r: 1.6, ph: 3.1 },
    { x: -4.2, z: 1.2, h: .7, r: 1.3, ph: 4.4 }
  ];
  const markGeo = new THREE.BufferGeometry();
  const markPos = new Float32Array((peaks.length + 1) * 3);
  markGeo.setAttribute('position', new THREE.BufferAttribute(markPos, 3));
  const markMat = new THREE.PointsMaterial({ size: .55, map: glow, color: colors.lamp, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const marks = new THREE.Points(markGeo, markMat);
  group.add(marks);

  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2(), hitP = new THREE.Vector3();
  const cur = { x: 2, z: 0, tx: 2, tz: 0, s: 0 };
  const cLine = new THREE.Color(), cLamp = new THREE.Color(), cAcc = new THREE.Color(), cOut = new THREE.Color();

  const layout = () => {
    const sm = isSmall();
    const k = fit(camera);
    camera.position.set(0, (sm ? 6 : 5.2) * k, (sm ? 12 : 11.2) * k);
    camera.lookAt(0, 0, -1);
  };
  layout();

  function setColors() {
    markMat.color.copy(colors.lamp);
    markMat.blending = isDark() ? THREE.AdditiveBlending : THREE.NormalBlending; markMat.needsUpdate = true;
  }
  setColors();

  const height = (x, z, t, amp) => {
    let y = .32 * Math.sin(x * .42 + t * .45) * Math.cos(z * .55 - t * .3)
      + .2 * Math.sin(x * .85 - z * .35 + t * .7)
      + .12 * Math.sin(z * 1.3 + t * .9)
      + (x / WIDTH + .5) * .55; // a long rising trend, left to right
    for (const p of peaks) {
      const d2 = (x - p.x) ** 2 + (z - p.z) ** 2;
      y += p.h * (.82 + .18 * Math.sin(t * .8 + p.ph)) * Math.exp(-d2 / (p.r * p.r));
    }
    const dc = (x - cur.x) ** 2 + (z - cur.z) ** 2;
    y += 1.9 * cur.s * Math.exp(-dc / 1.6);
    return y * amp;
  };

  return {
    resize: layout,
    setColors,
    update(t, dt, scroll) {
      const [W, H] = ctx.size();
      const intro = easeOut(t / 2.2);
      const amp = intro * (1 - scroll * .75);
      // Cursor lifts the ground where it points.
      let target = 0;
      if (finePointer && pointer.inside) {
        ndc.set(pointer.sx / W * 2 - 1, -(pointer.sy / H) * 2 + 1);
        raycaster.setFromCamera(ndc, camera);
        if (raycaster.ray.intersectPlane(plane, hitP)) {
          group.worldToLocal(hitP);
          if (Math.abs(hitP.x) < WIDTH / 2 && Math.abs(hitP.z) < DEPTH / 2) { cur.tx = hitP.x; cur.tz = hitP.z; target = 1; }
        }
      } else if (!finePointer) {
        cur.tx = Math.sin(t * .3) * 4 + 1; cur.tz = Math.cos(t * .23) * 2.5; target = .6;
      }
      const k = Math.min(1, dt * 4);
      cur.x += (cur.tx - cur.x) * k; cur.z += (cur.tz - cur.z) * k; cur.s += (target - cur.s) * Math.min(1, dt * 2.5);

      cLine.copy(colors['hero-line']); cLamp.copy(colors.lamp); cAcc.copy(colors['hero-accent']);
      for (let i = 0; i < count; i++) {
        const x = pos[i * 3], z = pos[i * 3 + 2];
        const y = height(x, z, t, amp);
        pos[i * 3 + 1] = y;
        const hot = smooth(1.05, 2.1, y / Math.max(amp, .001));
        cOut.copy(cLine).lerp(cAcc, smooth(.6, 1.2, y / Math.max(amp, .001)) * .6).lerp(cLamp, hot);
        col[i * 3] = cOut.r; col[i * 3 + 1] = cOut.g; col[i * 3 + 2] = cOut.b;
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.color.needsUpdate = true;

      peaks.forEach((p, i) => { markPos[i * 3] = p.x; markPos[i * 3 + 1] = height(p.x, p.z, t, amp) + .08; markPos[i * 3 + 2] = p.z; });
      const n = peaks.length;
      markPos[n * 3] = cur.x; markPos[n * 3 + 1] = height(cur.x, cur.z, t, amp) + .08; markPos[n * 3 + 2] = cur.z;
      markGeo.attributes.position.needsUpdate = true;
      markMat.opacity = intro * .95;

      group.rotation.y = -.18 + pointer.x * .12;
      group.rotation.x = pointer.y * .04;
      group.position.y = -scroll * 1.5;
    },
    dispose() { disposeGroup(scene, group); }
  };
}
