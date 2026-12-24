/* El único objeto 3D de la portada: una cinta cerrada, blanca de un lado y azul del otro, que hace sombra sobre la página.
   Gira muy despacio, se inclina con el mouse y da una vuelta al tocar la portada. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const RADIO = 3.1, ANCHO = 1.7, GROSOR = .13, BLANCO = [.93, .945, .96], AZUL = [.022, .085, .215];

/** Una sección rectangular de cantos redondos que recorre un círculo mientras da una vuelta sobre sí misma. */
function cinta(pasos) {
  const sec = [], b = GROSOR / 2, l = ANCHO / 2 - b, C = 7;   // puntos de la sección: x a lo ancho, y a lo grueso, con su normal
  for (let i = 0; i <= 10; i++) sec.push([l - 2 * l * i / 10, b, 0, 1, 1]);
  for (let i = 0; i <= C; i++) { const a = Math.PI / 2 + Math.PI * i / C; sec.push([-l + b * Math.cos(a), b * Math.sin(a), Math.cos(a), Math.sin(a), 0]); }
  for (let i = 0; i <= 10; i++) sec.push([-l + 2 * l * i / 10, -b, 0, -1, 0]);
  for (let i = 0; i <= C; i++) { const a = -Math.PI / 2 + Math.PI * i / C; sec.push([l + b * Math.cos(a), b * Math.sin(a), Math.cos(a), Math.sin(a), 0]); }
  const n = sec.length, pos = [], nor = [], col = [], idx = [], P = new THREE.Vector3(), rad = new THREE.Vector3(), z = new THREE.Vector3(0, 0, 1), u = new THREE.Vector3(), v = new THREE.Vector3();
  for (let j = 0; j <= pasos; j++) { const t = j / pasos * Math.PI * 2, g = t + .5 * Math.sin(t); rad.set(Math.cos(t), Math.sin(t), 0); P.copy(rad).multiplyScalar(RADIO); P.z = .75 * Math.sin(2 * t); u.copy(z).multiplyScalar(Math.cos(g)).addScaledVector(rad, Math.sin(g)); v.copy(rad).multiplyScalar(Math.cos(g)).addScaledVector(z, -Math.sin(g));
    for (const [x, y, nx, ny, lado] of sec) { pos.push(P.x + u.x * x + v.x * y, P.y + u.y * x + v.y * y, P.z + u.z * x + v.z * y); nor.push(u.x * nx + v.x * ny, u.y * nx + v.y * ny, u.z * nx + v.z * ny); col.push(...(lado ? AZUL : BLANCO)); } }
  for (let j = 0; j < pasos; j++) for (let i = 0; i < n; i++) { const a = j * n + i, c = j * n + (i + 1) % n; idx.push(a, c, a + n, c, c + n, a + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}

export function crearPortada(canvas, { quieto = false } = {}) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); let dpr = Math.min(devicePixelRatio, 2); R.setClearColor(0, 0); R.toneMapping = THREE.NeutralToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.VSMShadowMap;
  const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 1, 80); { const pm = new THREE.PMREMGenerator(R); escena.environment = pm.fromScene(new RoomEnvironment(), .06).texture; escena.environmentIntensity = .8; pm.dispose(); }
  const pieza = new THREE.Mesh(cinta(260), new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .62, clearcoat: .15, clearcoatRoughness: .5 })); pieza.castShadow = pieza.receiveShadow = true; const grupo = new THREE.Group(); grupo.add(pieza); escena.add(grupo);
  const sol = new THREE.DirectionalLight(0xffffff, 2.2); sol.castShadow = true; sol.shadow.mapSize.setScalar(1024); Object.assign(sol.shadow, { radius: 9, blurSamples: 20, bias: -.0006 }); Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 }); escena.add(sol, sol.target);
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ color: 0x1b2a3d, opacity: .13 })); pared.position.z = -4.2; pared.receiveShadow = true; escena.add(pared);
  const r = { x: 0, y: 0, sx: 0, sy: 0 }; let t = 0, vuelta = 0, va = 0, oscuro = 0, oA = null;
  return {
    medir() { const W = canvas.clientWidth, H = canvas.clientHeight, v = W < 861, alto = 2 * 26 * Math.tan(12 * Math.PI / 180), ancho = alto * W / H; R.setPixelRatio(dpr); R.setSize(W, H, false); cam.aspect = W / H; cam.position.set(0, 0, 26); cam.updateProjectionMatrix();
      grupo.position.set(ancho * (v ? 0 : .23), alto * (v ? .18 : .05), 0); grupo.scale.setScalar(v ? Math.min(ancho / 8.6, .62) : Math.min(1.04, ancho / 19)); sol.target.position.copy(grupo.position); sol.position.copy(grupo.position).add(new THREE.Vector3(-7, 9, 13)); },
    raton(x, y) { r.x = x; r.y = y; }, noche(v) { if (oA === null) oscuro = +v; oA = +v; }, girar() { if (!quieto) va += Math.PI * 2; }, aliviar() { if (dpr > 1) { dpr = Math.max(1, dpr - .5); this.medir(); } },
    cuadro(dt, baja = 0) { const s = w => quieto ? 1 : 1 - Math.exp(-dt * w); if (!quieto) t += dt; vuelta += (va - vuelta) * s(1.7); oscuro += ((oA ?? 0) - oscuro) * s(6); escena.environmentIntensity = .8 - .42 * oscuro; sol.intensity = 2.2 - .5 * oscuro; pared.material.opacity = .13 + .37 * oscuro; pared.material.color.setRGB(.011 * (1 - oscuro), .023 * (1 - oscuro), .047 * (1 - oscuro)); r.sx += (r.x - r.sx) * s(2.5); r.sy += (r.y - r.sy) * s(2.5);
      grupo.rotation.set(-.5 + r.sy * .16 + baja * .5, .5 + r.sx * .26 + vuelta + .1 * Math.sin(t * .3), 0); pieza.rotation.z = 1.62 + .4 * Math.sin(t * .14); R.render(escena, cam); }
  };
}
