/* ==========================================================================
   Piezas: el motivo del sitio es ordenar. Miles de fichas 3D sueltas que se
   acomodan solas: en la portada forman el retrato y en Educación, una figura por
   estudio. El cursor las desordena y ellas vuelven a su lugar.
   ========================================================================== */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const azar = semilla => () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
const suave = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const PALETA = { verde: 0x14584a, mandarina: 0xff6a2b, cielo: 0xa9cdf2, manteca: 0xffd37a, crema: 0xf6efe2, rosa: 0xf4b6c0 };

/* --- El retrato: fichas chicas donde hay detalle y grandes donde no ------------------------- */
export async function retrato(url, { fino = 3 } = {}) {
  const img = new Image(); img.src = url; await img.decode();
  const W = 540, H = 690, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, W, H).data;
  const r = azar(23), fichas = [], cara = { x: 276, y: 150, a: 92, b: 142 };
  const medir = (px, py, l) => {
    let n = 0, R = 0, G = 0, B = 0, s = 0, s2 = 0, tot = 0; const paso = Math.max(1, Math.floor(l / 6));
    for (let j = py; j < py + l; j += paso) for (let i = px; i < px + l; i += paso) { tot++; if (i < 0 || j < 0 || i >= W || j >= H) continue; const k = (j * W + i) * 4; if (d[k + 3] < 128) continue; const u = d[k] * .3 + d[k + 1] * .59 + d[k + 2] * .11; n++; R += d[k]; G += d[k + 1]; B += d[k + 2]; s += u; s2 += u * u; }
    return { lleno: n / tot, R: R / n, G: G / n, B: B / n, u: s / n, desvio: n ? Math.sqrt(Math.max(0, s2 / n - (s / n) ** 2)) : 0 };
  };
  const partir = (px, py, l) => {
    const m = medir(px, py, l); if (!m.lleno) return;
    const cx = px + l / 2, cy = py + l / 2, e = ((cx - cara.x) / cara.a) ** 2 + ((cy - cara.y) / cara.b) ** 2, enCara = e < 1.15;
    if (l > fino && (m.lleno < .92 || (enCara ? m.desvio > (l > 12 ? 1 : 4.2) || l > 12 : m.desvio > 9 || l > 24 || cy < 335 && l > 12 || l > 12 && r() < .25))) { const h = l / 2; partir(px, py, h); partir(px + h, py, h); partir(px, py + h, h); partir(px + h, py + h, h); return; }
    if (m.lleno < .5) return;
    // relieve: la cabeza es un óvalo y el torso, un cilindro ancho
    const z = enCara ? .3 + Math.sqrt(Math.max(0, 1.15 - e)) * .62 : cy > 300 ? Math.sqrt(Math.max(0, 1 - ((cx - 272) / 300) ** 2)) * .75 : .12;
    fichas.push({ x: (cx - 272) / 100, y: (H / 2 - cy) / 100, z: z + (r() - .5) * .05, l: l / 100, R: m.R, G: m.G, B: m.B, u: m.u, ropa: cy > 338 || cy > 288 && Math.abs(cx - 275) > 78, a: r() });
  };
  for (let j = 0; j < H; j += 48) for (let i = -12; i < W; i += 48) partir(i, j, 48);
  return { fichas, alto: H / 100 };
}

/** El color de cada ficha del retrato: la piel, en tonos cálidos; la ropa, con la paleta del sitio. */
export function tenir({ fichas }) {
  const ropa = [[PALETA.crema, .5], [0xeadcc2, .83], [PALETA.manteca, .89], [PALETA.mandarina, .93], [0x7fb2e8, .97], [PALETA.verde, 1]], c = new THREE.Color(), o = new THREE.Color();
  const rampa = [[0, 0x0c1f1b], [.2, 0x33231d], [.42, 0xa3502c], [.62, 0xf08a4f], [.8, 0xffc08c], [1, 0xffeeda]].map(([t, h]) => [t, new THREE.Color(h)]);
  return fichas.map(f => {
    if (f.ropa) { c.set(ropa.find(([, p]) => f.a <= p)[0]); return c.clone().multiplyScalar(.5 + clamp((f.u - 80) / 110) * .5); }
    const t = clamp((f.u - 14) / 178), k = rampa.findIndex(([q]) => q >= t), [a, ca] = rampa[Math.max(0, k - 1)], [b, cb] = rampa[k];
    c.copy(ca).lerp(cb, b > a ? (t - a) / (b - a) : 0); return c.lerp(o.setRGB(f.R / 255, f.G / 255, f.B / 255, THREE.SRGBColorSpace), .5).clone();
  });
}

/** @param destinos lista de figuras; cada figura, un arreglo de {x, y, z, l, rx, ry, rz}, todas con la misma cantidad */
export function crearPiezas(canvas, { destinos, colores, vista, chico = false, gira = 0, espesor = .5, radio = .75, sombra = .16 }) {
  const N = destinos[0].length, renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  let dpr = Math.min(devicePixelRatio, chico ? 1.5 : 1.75), W = 1, H = 1; renderer.setClearColor(0, 0); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(vista.fov, 1, .5, 80), grupo = new THREE.Group(); scene.add(grupo);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .62; pm.dispose();
  const sol = new THREE.DirectionalLight(0xfff1e0, 2.5); sol.position.set(-6, 7, 9); sol.castShadow = true; sol.shadow.mapSize.setScalar(chico ? 1024 : 2048); sol.shadow.bias = -.0006; sol.shadow.normalBias = .012; sol.shadow.radius = 7;
  const A = vista.area; Object.assign(sol.shadow.camera, { left: -A, right: A, top: A, bottom: -A, near: 1, far: 30 }); scene.add(sol);
  const geo = new RoundedBoxGeometry(1, 1, 1, 1, .14), mat = new THREE.MeshPhysicalMaterial({ roughness: .42, clearcoat: .35, clearcoatRoughness: .3 }), malla = new THREE.InstancedMesh(geo, mat, N);
  malla.instanceMatrix.setUsage(THREE.DynamicDrawUsage); malla.castShadow = malla.receiveShadow = true; malla.frustumCulled = false; grupo.add(malla); colores.forEach((c, i) => malla.setColorAt(i, c));
  if (sombra) { const pared = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ opacity: sombra, color: 0x0f2b26 })); pared.position.z = -.55; pared.receiveShadow = true; scene.add(pared); }

  // estado de cada ficha: posición, velocidad y giro
  const P = new Float32Array(N * 3), V = new Float32Array(N * 3), G = new Float32Array(N * 3), GV = new Float32Array(N * 3), L = new Float32Array(N), T = new Float32Array(N * 3), TG = new Float32Array(N * 3), TL = new Float32Array(N), S = new Float32Array(N * 4), M = malla.instanceMatrix.array, r = azar(71);
  const apuntar = i => destinos[i].forEach((f, k) => { T[k * 3] = f.x; T[k * 3 + 1] = f.y; T[k * 3 + 2] = f.z; TG[k * 3] = f.rx || 0; TG[k * 3 + 1] = f.ry || 0; TG[k * 3 + 2] = f.rz || 0; TL[k] = f.l; });
  let actual = 0, t = 0, reloj = 0, quietas = false, fuga = 0, ang = 0, lento = 0; apuntar(0);
  for (let k = 0; k < N; k++) {
    const a = r() * 6.283, b = Math.sqrt(r()) * vista.nube; P[k * 3] = Math.cos(a) * b * 1.7; P[k * 3 + 1] = Math.sin(a) * b * .8; P[k * 3 + 2] = (r() - .35) * 5; for (let j = 0; j < 3; j++) G[k * 3 + j] = (r() - .5) * 7; L[k] = TL[k];
    S[k * 4] = r(); S[k * 4 + 1] = (r() - .5) * 2; S[k * 4 + 2] = (r() - .5) * 2; S[k * 4 + 3] = r();
  }
  const escribir = k => {
    const x = G[k * 3], y = G[k * 3 + 1], z = G[k * 3 + 2], a = Math.hypot(x, y, z), i = k * 16, l = L[k] * .955, e = Math.max(.05, L[k] * espesor);
    let xx = 1, xy = 0, xz = 0, yx = 0, yy = 1, yz = 0, zx = 0, zy = 0, zz = 1;
    if (a > .0005) { const s = Math.sin(a), c = Math.cos(a), q = 1 - c, u = x / a, v = y / a, w = z / a; xx = c + u * u * q; xy = u * v * q + w * s; xz = u * w * q - v * s; yx = u * v * q - w * s; yy = c + v * v * q; yz = v * w * q + u * s; zx = u * w * q + v * s; zy = v * w * q - u * s; zz = c + w * w * q; }
    M[i] = xx * l; M[i + 1] = xy * l; M[i + 2] = xz * l; M[i + 4] = yx * l; M[i + 5] = yy * l; M[i + 6] = yz * l; M[i + 8] = zx * e; M[i + 9] = zy * e; M[i + 10] = zz * e; M[i + 12] = P[k * 3]; M[i + 13] = P[k * 3 + 1]; M[i + 14] = P[k * 3 + 2]; M[i + 15] = 1;
  };
  const fijar = () => { P.set(T); G.set(TG); L.set(TL); V.fill(0); GV.fill(0); for (let k = 0; k < N; k++) escribir(k); malla.instanceMatrix.needsUpdate = true; renderer.shadowMap.needsUpdate = true; };

  const raton = { x: 0, y: 0, sx: 0, sy: 0, hay: false, px: 0, py: 0, vel: 0 }, rayo = new THREE.Raycaster(), plano = new THREE.Plane(new THREE.Vector3(0, 0, 1), -.4), toca = new THREE.Vector3(99, 99, 0), antes = new THREE.Vector3(99, 99, 0), ndc = new THREE.Vector2(), inv = new THREE.Matrix4();
  const encuadrar = () => { const v = W / H < .85 && vista.m ? { ...vista, ...vista.m } : vista; camera.fov = v.fov; camera.aspect = W / H; const dist = v.ancho ? Math.max(v.z, v.ancho / 2 / Math.tan(v.fov * Math.PI / 360) / camera.aspect) : v.z; camera.position.set(raton.sx * 1.5, v.y - raton.sy * .7, dist); camera.lookAt(0, v.y, 0); camera.setViewOffset(W, H, 0, -(v.baja || 0) * H, W, H); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); };

  function mover(dt) {
    reloj += dt; let energia = 0; const f = suave(.12, 1, fuga), kT = 6 + 46 * suave(.1, 1.7, reloj), am = Math.exp(-dt * (5.2 + 3 * suave(.6, 2, reloj))), R2 = radio * radio;
    const hay = raton.hay && toca.x < 90, fx = hay && antes.x < 90 ? toca.x - antes.x : 0, fy = hay && antes.x < 90 ? toca.y - antes.y : 0, golpe = Math.min(1, Math.hypot(fx, fy) * 6); antes.copy(toca);
    for (let k = 0; k < N; k++) {
      const i = k * 3, j = k * 4, pes = 1 / (1 + L[k] * 3), rez = suave(S[j] * .7, S[j] * .7 + .7, reloj), ka = kT * rez * (.75 + .5 * S[j + 3]);
      const tx = T[i] + f * S[j + 1] * 5, ty = T[i + 1] - f * f * (3 + 7 * S[j]), tz = T[i + 2] + f * (S[j + 2] + .6) * 4;
      let ax = (tx - P[i]) * ka, ay = (ty - P[i + 1]) * ka, az = (tz - P[i + 2]) * ka;
      if (hay) { const dx = P[i] - toca.x, dy = P[i + 1] - toca.y, d2 = dx * dx + dy * dy; if (d2 < R2) { const q = 1 - Math.sqrt(d2) / radio, w = q * q * pes, d = Math.sqrt(d2) + .02; ax += dx / d * w * 9 + fx * w * 170; ay += dy / d * w * 9 + fy * w * 170; az += w * (26 + 95 * golpe); GV[i] += (S[j + 1] * 40 * golpe - dy * 16) * w * dt * 6; GV[i + 1] += (S[j + 2] * 40 * golpe + dx * 16) * w * dt * 6; GV[i + 2] += S[j + 1] * 24 * golpe * w * dt * 6; } }
      V[i] = (V[i] + ax * dt) * am; V[i + 1] = (V[i + 1] + ay * dt) * am; V[i + 2] = (V[i + 2] + az * dt) * am;
      P[i] += V[i] * dt; P[i + 1] += V[i + 1] * dt; P[i + 2] += V[i + 2] * dt;
      for (let q = 0; q < 3; q++) { GV[i + q] = (GV[i + q] + (TG[i + q] + f * S[j + 1 + q % 2] * 4 - G[i + q]) * ka * .8 * dt) * am; G[i + q] += GV[i + q] * dt; }
      L[k] += (TL[k] - L[k]) * Math.min(1, dt * 5); energia += V[i] * V[i] + V[i + 1] * V[i + 1] + V[i + 2] * V[i + 2] + GV[i] * GV[i]; escribir(k);
    }
    malla.instanceMatrix.needsUpdate = true; renderer.shadowMap.needsUpdate = true; return energia / N;
  }
  return {
    renderer, info: () => renderer.info.render, N,
    medir() { W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); encuadrar(); quietas = false; },
    mouse(x, y) { if (x === undefined) { raton.hay = false; toca.set(99, 99, 0); return; } const q = canvas.getBoundingClientRect(); raton.x = (x - q.left) / q.width * 2 - 1; raton.y = (y - q.top) / q.height * 2 - 1; raton.hay = Math.abs(raton.x) < 1.05 && Math.abs(raton.y) < 1.05; quietas = false; },
    elegir(i) { if (i === actual) return; actual = i; apuntar(i); quietas = false; for (let k = 0; k < N; k++) for (let j = 0; j < 3; j++) { V[k * 3 + j] += (S[k * 4 + 1 + j % 2]) * 3.5; GV[k * 3 + j] += S[k * 4 + 1 + j % 2] * 9; } },
    /** 0: todo en su lugar. 1: las fichas se soltaron. */
    soltar(v) { if (Math.abs(v - fuga) > .001) { fuga = v; quietas = false; } },
    cuadro(dt, quieto) {
      t += dt; const k = quieto ? 1 : 1 - Math.exp(-dt * 3), ax = raton.sx, ay = raton.sy;
      raton.sx += ((quieto ? 0 : raton.x) - raton.sx) * k; raton.sy += ((quieto ? 0 : raton.y) - raton.sy) * k; encuadrar();
      if (gira) { ang += quieto ? 0 : dt * gira; grupo.rotation.set(.62, ang + .5, 0); } grupo.updateMatrixWorld();
      if (raton.hay && !quieto) { rayo.setFromCamera(ndc.set(raton.x, -raton.y), camera); if (rayo.ray.intersectPlane(plano, toca) && gira) toca.applyMatrix4(inv.copy(grupo.matrixWorld).invert()); }
      if (quieto) fijar(); else if (!quietas) { const e = mover(Math.min(dt, .033)); if (reloj > 3 && e < 1e-6 && !raton.hay) quietas = true; }
      else if (!gira && Math.hypot(raton.sx - ax, raton.sy - ay) < 1e-5) return;
      if (gira) renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);
      if (!quieto && reloj > 1) { lento = dt > .036 ? lento + 1 : Math.max(0, lento - 2); if (lento > 40 && dpr > .9) { dpr *= .8; lento = 0; this.medir(); } }
    }
  };
}

/** Tres figuras hechas con las mismas fichas: cubo, anillo y esfera. */
export function figuras() {
  const n = 8, N = n ** 3, mira = (x, y, z) => { const a = Math.acos(clamp(z, -1, 1)), s = Math.hypot(x, y) || 1; return { rx: -y / s * a, ry: x / s * a, rz: 0 }; }, r = azar(9);
  const cubo = Array.from({ length: N }, (_, i) => ({ x: (i % n - 3.5) * .27, y: (Math.floor(i / n) % n - 3.5) * .27, z: (Math.floor(i / n / n) - 3.5) * .27, l: .19 }));
  const anillo = Array.from({ length: N }, (_, i) => { const a = i % 32 / 32 * 6.2832, b = (Math.floor(i / 32) + (i % 2) * .5) / 16 * 6.2832, nx = Math.cos(b) * Math.cos(a), ny = Math.sin(b), nz = Math.cos(b) * Math.sin(a), R = 1.02, q = .42; return { x: R * Math.cos(a) + q * nx, y: q * ny, z: R * Math.sin(a) + q * nz, l: .15 + .05 * Math.cos(b), ...mira(nx, ny, nz) }; });
  const esfera = Array.from({ length: N }, (_, i) => { const y = 1 - (i + .5) / N * 2, q = Math.sqrt(1 - y * y), a = i * 2.39996, x = Math.cos(a) * q, z = Math.sin(a) * q; return { x: x * 1.3, y: y * 1.3, z: z * 1.3, l: .185, ...mira(x, y, z) }; });
  const tonos = [PALETA.verde, PALETA.verde, PALETA.mandarina, PALETA.mandarina, PALETA.crema, 0x7fb2e8];
  return { destinos: [cubo, anillo, esfera], colores: Array.from({ length: N }, () => new THREE.Color(tonos[Math.floor(r() * tonos.length)])) };
}
