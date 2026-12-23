/* ==========================================================================
   La maqueta de la portada: Chaná I y su barrio, con geometría real.
   El barrio es blanco, como una maqueta de estudio; el edificio lleva sus
   materiales. Solo dibuja cuando algo cambia.
   ========================================================================== */
import * as THREE from 'three';

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

const CIELO = 0xe9f3ee;   // el horizonte: mismo valor que --horizonte en style.css

/* La cámara va de A a B según el scroll. pos/look en metros; x/y corren la escena en pantalla
   (en A, la altura de cámara y la y salen de encuadrar(), según dónde quede el nombre);
   sol: de dónde viene la luz; m: cambios en pantallas verticales. */
const VISTA_A = { pos: [74, 25, 104], look: [0, 7, 0], fov: 25, x: .1, y: 0, sol: [-34, 44, 78], m: { fov: 42, x: 0 } };
const VISTA_B = { pos: [100, 74, 96], look: [0, 4, 0], fov: 25, x: .1, y: 0, sol: [-34, 44, 78], m: { fov: 42, x: 0 } };

/* --------------------------------------------------------------------------
   Geometría
   -------------------------------------------------------------------------- */
const VISTA = [.6, .8];   // rumbo horizontal desde el edificio hacia la cámara
const pares = f => { const r = []; for (let i = 0; i < f.length; i += 2) r.push([f[i], f[i + 1]]); return r; };
const area = r => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return s / 2; };
const orient = (r, pos) => (area(r) > 0) === pos ? r : r.slice().reverse();
const dentro = (x, z, r) => {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++)
    if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c;
  return c;
};

/** Acumula prismas en una sola geometría. */
export class Prismas {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  tri(a, b, c, n, ua, ub, uc, col) {
    this.p.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) { this.n.push(...n); if (col) this.c.push(...col); }
    this.u.push(...ua, ...ub, ...uc);
  }
  prisma(poly, y0, y1, { color, tapa = true, colorTapa } = {}) {
    const rings = poly.map((f, i) => orient(pares(f), i === 0));
    for (const r of rings) {
      let acc = 0;
      for (let i = 0; i < r.length; i++) {
        const a = r[i], b = r[(i + 1) % r.length], ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez);
        if (L < .01) continue;
        const n = [ez / L, 0, -ex / L], col = color && color((a[0] + b[0]) / 2 + n[0] * .2, (a[1] + b[1]) / 2 + n[2] * .2);
        const A = [a[0], y0, a[1]], B = [b[0], y0, b[1]], C = [b[0], y1, b[1]], D = [a[0], y1, a[1]];
        this.tri(A, C, B, n, [acc, y0], [acc + L, y1], [acc + L, y0], col);
        this.tri(A, D, C, n, [acc, y0], [acc, y1], [acc + L, y1], col);
        acc += L;
      }
    }
    if (tapa) this.tapa(rings, y1, colorTapa);
  }
  tapa(rings, y, col) {
    const v = rings.map(r => r.map(p => new THREE.Vector2(p[0], p[1])));
    const all = v.flat();
    for (const t of THREE.ShapeUtils.triangulateShape(v[0], v.slice(1))) {
      let [a, b, c] = t.map(i => all[i]);
      if ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) > 0) [b, c] = [c, b];
      this.tri([a.x, y, a.y], [b.x, y, b.y], [c.x, y, c.y], [0, 1, 0], [-1, -1], [-1, -1], [-1, -1], col);
    }
  }
  caja(cx, cy, cz, sx, sy, sz, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot);
    const q = [[-sx / 2, -sz / 2], [sx / 2, -sz / 2], [sx / 2, sz / 2], [-sx / 2, sz / 2]].map(([x, z]) => [cx + x * c + z * s, cz - x * s + z * c]);
    this.prisma([q.flat()], cy - sy / 2, cy + sy / 2);
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    if (this.c.length) g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    return g;
  }
}

const lienzo = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

/* --------------------------------------------------------------------------
   Escena
   -------------------------------------------------------------------------- */
export async function crearEscena(canvas, { chico = false } = {}) {
  const base = new URL('../assets/maqueta/', import.meta.url);
  const [E, B] = await Promise.all(['edificio.json', 'barrio.json'].map(f => fetch(new URL(f, base)).then(r => { if (!r.ok) throw new Error(f); return r.json(); })));

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  let dpr = Math.min(devicePixelRatio || 1, chico ? 1.6 : 1.75);
  renderer.setPixelRatio(dpr);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene(), fondo = new THREE.Color(CIELO);   // sin fondo: detrás de la maqueta se ve el nombre
  scene.fog = new THREE.Fog(CIELO, 120, 420);
  const camera = new THREE.PerspectiveCamera(30, 1, 2, 1600);

  /* --- Luz: un sol y una cúpula de luces suaves con sombra, para que cada volumen apoye --- */
  const hemi = new THREE.HemisphereLight(0xffffff, 0xdfe8e4, 1.15);
  const luz = (color, i, tam, bias) => { const l = new THREE.DirectionalLight(color, i); l.castShadow = true; l.shadow.mapSize.setScalar(tam); l.shadow.bias = -.0005; l.shadow.normalBias = bias; scene.add(l, l.target); return l; };
  const sol = luz(0xfff3e2, 1.75, 2048, chico ? .16 : .1);
  const N = chico ? 2 : 5, cupula = [];
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2 + .7, l = luz(0xeaf1f6, 1.5 / N, 1024, .35); l.position.set(Math.cos(a) * 120, 118, Math.sin(a) * 120); cupula.push(l); }
  scene.add(hemi);
  const abrirSombra = (l, r) => { const c = l.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = 20; c.far = 420; c.updateProjectionMatrix(); };
  cupula.forEach(l => abrirSombra(l, 125));

  /* --- Piso: su color compensa la luz para fundirse con el fondo --------------------------- */
  const pisoM = new THREE.MeshLambertMaterial();
  const piso = new THREE.Mesh(new THREE.CircleGeometry(1500, 48).rotateX(-Math.PI / 2), pisoM);
  piso.position.y = -.05; piso.receiveShadow = true; scene.add(piso);
  const emparejarPiso = () => {
    const E = [0, 0, 0], suma = (c, k) => { E[0] += c.r * k; E[1] += c.g * k; E[2] += c.b * k; };
    suma(hemi.color, hemi.intensity); [sol, ...cupula].forEach(l => suma(l.color, l.intensity * l.position.clone().normalize().y));
    pisoM.color.setRGB(...['r', 'g', 'b'].map((c, i) => fondo[c] * Math.PI / E[i]));
  };

  /* --- Barrio ------------------------------------------------------------------------------- */
  const U = { uGrow: { value: 0 }, uOjo: { value: new THREE.Vector4(74, 25, 104, .04) } };   // uOjo: cámara y tangente del alto permitido
  const barrio = new THREE.Group(); scene.add(barrio);
  {
    const g = new Prismas(), info = [];
    B.b.forEach((b, i) => {
      const r = b.slice(1).map(v => v / 10), n0 = g.p.length / 3;
      let alto = b[0] / 10, cx = 0, cz = 0; for (let k = 0; k < r.length; k += 2) { cx += r[k]; cz += r[k + 1]; }
      cx /= r.length / 2; cz /= r.length / 2;
      // vista despejada: lo que se interpone entre la cámara y Chaná I no pasa la línea de visión
      const s0 = cx * VISTA[0] + cz * VISTA[1], lado = Math.abs(cx * VISTA[1] - cz * VISTA[0]);
      if (s0 > 12) { const k = clamp((lado - 24 - s0 * .1) / 14); alto = Math.min(alto, lerp(Math.max(2.6, (s0 - 14) * .2), alto, k)); }
      g.prisma([r], 0, alto);
      const s = hash(i + 1); for (let k = n0; k < g.p.length / 3; k++) info.push(cx, cz, s, alto);
    });
    const geo = g.geo(); geo.setAttribute('aB', new THREE.Float32BufferAttribute(info, 4));
    const crecer = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = 'attribute vec4 aB; uniform float uGrow; uniform vec4 uOjo;\n' + s.vertexShader.replace('#include <begin_vertex>',
        `#include <begin_vertex>
         float gd = clamp(uGrow * 1.9 - length(aB.xy) / 205. * .65 - aB.z * .25, 0., 1.); gd = 1. - pow(1. - gd, 3.);
         float lejos = distance(aB.xy, uOjo.xz), techo = uOjo.y + lejos * uOjo.w * (.3 + .7 * fract(aB.z * 7.3)) * mix(1., .2, smoothstep(175., 225., lejos));   // el barrio apenas pisa las letras
         transformed.y = mix(-.4, min(transformed.y, techo), gd);`);
    };
    const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
    m.onBeforeCompile = s => {
      crecer(s);
      s.vertexShader = 'varying vec2 vU; varying float vS;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n vU = uv; vS = aB.z;');
      s.fragmentShader = 'varying vec2 vU; varying float vS;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= .955 + .045 * vS;
        if (vU.y > -.5) { float q = vU.y / 3.05, a = fwidth(q); float l = 1. - smoothstep(.02, .02 + a * 1.5, abs(fract(q + .5) - .5));
          diffuseColor.rgb *= (1. - .1 * l * (1. - smoothstep(.12, .4, a))) * mix(.86, 1., smoothstep(0., 6., vU.y)); }`);
    };
    const ciudad = new THREE.Mesh(geo, m); ciudad.castShadow = ciudad.receiveShadow = true; ciudad.frustumCulled = false;
    ciudad.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); ciudad.customDepthMaterial.onBeforeCompile = crecer;
    barrio.add(ciudad);
  }
  const nA = B.trees.length / 2, arboles = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshLambertMaterial({ color: 0xdde4dd }), nA), uArbol = { value: 1 };
  const achicar = s => { s.uniforms.uArbol = uArbol; s.vertexShader = 'uniform float uArbol;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed *= uArbol;'); };
  arboles.material.onBeforeCompile = achicar; arboles.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); arboles.customDepthMaterial.onBeforeCompile = achicar;
  arboles.castShadow = arboles.receiveShadow = true; arboles.frustumCulled = false;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < nA; i++) {
    const tx = B.trees[i * 2], tz = B.trees[i * 2 + 1], s0 = tx * VISTA[0] + tz * VISTA[1], tapa = s0 > -8 && s0 < 70 && Math.abs(tx * VISTA[1] - tz * VISTA[0]) < 34;
    const r = tapa ? .001 : 1.5 + hash(i + 7) * 1.3;
    arboles.setMatrixAt(i, M.compose(V.set(tx, 2.4 + r * .6, tz), Q.identity(), S.set(r, r * 1.12, r)));
  }
  barrio.add(arboles);

  /* --- Chaná I --------------------------------------------------------------------------------- */
  const edificio = new THREE.Group(); scene.add(edificio);
  const ladrillo = lienzo(256, 256, (c, w, h) => {
    c.fillStyle = '#a58a7e'; c.fillRect(0, 0, w, h);
    const fh = 16, fw = 64;
    for (let y = 0; y < h / fh; y++) for (let x = -1; x < w / fw + 1; x++) {
      const k = hash(((x + 4) % 4) * 7 + y * 13); c.fillStyle = `hsl(${12 + k * 7} ${30 + k * 10}% ${34 + k * 13}%)`;
      c.fillRect(x * fw + (y % 2 ? fw / 2 : 0) + 1.5, y * fh + 1.5, fw - 3, fh - 3);
    }
  });
  ladrillo.wrapS = ladrillo.wrapT = THREE.RepeatWrapping; ladrillo.repeat.set(1, 1); ladrillo.anisotropy = 8;
  const mat = {
    ladrillo: new THREE.MeshLambertMaterial({ map: ladrillo }),
    muro: new THREE.MeshLambertMaterial({ vertexColors: true }),
    losa: new THREE.MeshLambertMaterial({ color: 0xf3f3f0 }),
    baranda: new THREE.MeshLambertMaterial({ color: 0xcfdedf, transparent: true, opacity: .38, side: THREE.DoubleSide, depthWrite: false }),
    vidrio: new THREE.MeshLambertMaterial({ color: 0xffffff })
  };
  mat.vidrio.onBeforeCompile = s => {
    s.vertexShader = 'attribute vec3 aV; flat varying vec3 vV; varying vec2 vQ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vV = aV; vQ = uv;');
    s.fragmentShader = 'flat varying vec3 vV; varying vec2 vQ;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec2 m = min(vQ, 1. - vQ) * vV.xy; float marco = max(1. - step(.07, min(m.x, m.y)), 1. - step(.035, abs(vQ.x - .5) * vV.x));
      diffuseColor.rgb = mix(mix(vec3(.07, .11, .13), vec3(.24, .33, .37), vQ.y * .8 + vV.z * .2), vec3(.03), marco);`);
  };

  const CHARCOAL = new THREE.Color(0x55575a).toArray(), BLANCO = new THREE.Color(0xf6f6f3).toArray(), CORTE = new THREE.Color(0x33383a).toArray();
  const unidades = E.units.map(u => ({ f: u.f, corePares: u.core.map(p => pares(p[0])) }));
  const pisos = E.floors.map((f, fi) => {
    const g = new THREE.Group(); edificio.add(g);
    const sombra = (geo, m) => { const x = new THREE.Mesh(geo, m); x.castShadow = x.receiveShadow = true; g.add(x); return x; };
    const propias = unidades.filter(u => u.f === f.id);
    const interior = (x, z) => propias.some(u => u.corePares.some(r => dentro(x, z, r)));
    // losa
    const L = new Prismas(); f.slab.forEach(s => L.prisma(s, fi === 0 ? 0 : f.z - f.t, f.z));
    if (fi === 0) L.u = L.u.map((v, i) => v === -1 ? (i % 2 ? .97 : .12) : v);
    const losa = sombra(L.geo(), fi === 0 ? mat.ladrillo : mat.losa);
    // muros, con antepechos y dinteles en cada ventana
    const W = new Prismas(), color = (x, z) => interior(x, z) ? BLANCO : CHARCOAL;
    const pared = (poly, y0, y1) => {
      W.prisma(poly, y0 - f.z, y1 - f.z, { color, colorTapa: CORTE });
    };
    f.walls.forEach(w => pared(w, f.z, f.z + f.h));
    f.wins.forEach(([cx, cz, a, l, t, sill, head]) => {
      const c = Math.cos(a), s = Math.sin(a), q = [[-l / 2, -t / 2], [l / 2, -t / 2], [l / 2, t / 2], [-l / 2, t / 2]].flatMap(([x, z]) => [cx + x * c + z * s, cz - x * s + z * c]);
      if (sill > .02) pared([q], f.z, f.z + sill);
      pared([q], f.z + head, f.z + f.h);
    });
    const muros = sombra(W.geo(), fi === 0 ? new THREE.MeshLambertMaterial({ vertexColors: true }) : mat.muro);
    muros.position.y = f.z;
    if (fi === 0) {   // la planta baja es de ladrillo por fuera
      muros.material.onBeforeCompile = s => {
        s.uniforms.uLad = { value: ladrillo };
        s.vertexShader = 'varying vec2 vL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vL = uv;');
        s.fragmentShader = 'varying vec2 vL; uniform sampler2D uLad;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n if (vL.x > -.5 && vColor.r < .4) diffuseColor.rgb = texture2D(uLad, vL).rgb;');
      };
    }
    // vidrios
    const vid = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat.vidrio, f.wins.length), aV = new Float32Array(f.wins.length * 3);
    f.wins.forEach(([cx, cz, a, l, , sill, head], i) => {
      vid.setMatrixAt(i, M.compose(V.set(cx, f.z + (sill + head) / 2, cz), Q.setFromAxisAngle(UP, a), S.set(l, head - sill, .07)));
      aV.set([l, head - sill, .04 + hash(i * 5 + fi * 31) * .9], i * 3);
    });
    vid.geometry.setAttribute('aV', new THREE.InstancedBufferAttribute(aV, 3)); vid.frustumCulled = false; g.add(vid);
    // barandas de vidrio
    const R = new Prismas();
    f.rails.forEach(r => { const p = pares(r); for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l];
      const A = [a[0], 0, a[1]], Bb = [b[0], 0, b[1]], C = [b[0], 1.05, b[1]], D = [a[0], 1.05, a[1]]; R.tri(A, C, Bb, n, [0, 0], [1, 1], [1, 0]); R.tri(A, D, C, n, [0, 0], [0, 1], [1, 1]); } });
    const baranda = new THREE.Mesh(R.geo(), mat.baranda); baranda.position.y = f.z; g.add(baranda);
    return { id: f.id, f, g, losa, muros, vid, baranda, sube: 0 };
  });

  // techo
  const azotea = new THREE.Group(), techoG = { g: azotea, sube: 0 }; edificio.add(azotea);
  const zT = 11.1, mk = (poly, a, b, m) => { const p = new Prismas(); p.prisma(poly, a, b); const x = new THREE.Mesh(p.geo(), m); x.castShadow = x.receiveShadow = true; azotea.add(x); return x; };
  mk(E.roof.main, zT, zT + .42, mat.losa);
  mk(E.roof.sum, zT, zT + 2.9, mat.losa); mk(E.roof.tanks, zT + .4, zT + 2.4, mat.losa); mk(E.roof.canopy, zT, zT + .3, mat.losa);

  /* --- Estado vivo -------------------------------------------------------------------------------- */
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 }, intro = { t: 0, on: true };
  let p = 0, W = 1, H = 1, retrato = false, sucia = true, firmaSol = '', firma = '', lento = 0;
  let ojoY = VISTA_A.pos[1], corre = 0;
  const get = (e, f) => retrato && e.m[f] !== undefined ? e.m[f] : e[f];
  abrirSombra(sol, 128);

  function medir() {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; retrato = W / H < .85;
    renderer.setSize(W, H, false); camera.aspect = W / H; sucia = true;
  }
  /** Acomoda la cámara para que el horizonte quede al pie del nombre y el edificio, sobre la hoja. */
  function encuadrar({ nombre, em, hoja }) {
    const v = VISTA_A, porGrado = H / get(v, 'fov'), centro = hoja - 4.1 * porGrado, d = Math.hypot(v.pos[0], v.pos[2]);
    const ang = clamp((centro - nombre) / porGrado, 4.2, 13) * Math.PI / 180;
    ojoY = v.look[1] + d * Math.tan(ang); corre = centro / H - .5;
    U.uOjo.value.set(v.pos[0], ojoY, v.pos[2], Math.tan(.38 * em / porGrado * Math.PI / 180)); firmaSol = ''; sucia = true;
  }
  function aplicar() {
    const a = VISTA_A, b = VISTA_B, t = ease(clamp(p)), it = intro.on ? 1 - Math.pow(1 - clamp(intro.t / 2.4), 3) : 1;
    const m3 = f => get(a, f).map((v, i) => lerp(v, get(b, f)[i], t)), m1 = f => lerp(get(a, f), get(b, f), t);
    const look = new THREE.Vector3(...m3('look')), dir = m3('sol'), y = lerp(corre, b.y, t), pos = new THREE.Vector3(...m3('pos')); pos.y = lerp(ojoY, b.pos[1], t);
    sol.position.set(...dir).normalize().multiplyScalar(200);
    U.uGrow.value = it; const ka = clamp(it * 1.6 - .5); uArbol.value = Math.max(ka, .001); arboles.visible = ka > .01;
    const sph = new THREE.Spherical().setFromVector3(pos.sub(look));
    sph.theta += mouse.sx * .035 + (1 - it) * .15; sph.phi -= mouse.sy * .02; sph.radius *= 1 + (1 - it) * .14;
    camera.position.setFromSpherical(sph).add(look); camera.lookAt(look);
    scene.fog.near = sph.radius * .95; scene.fog.far = sph.radius + 175;
    camera.fov = m1('fov'); camera.setViewOffset(W, H, -m1('x') * W, -y * H, W, H); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    // las sombras se recalculan solo si se movió el sol o la geometría
    const fs = [dir.map(v => v.toFixed(1)), it.toFixed(3)].join(); if (fs !== firmaSol) { firmaSol = fs; emparejarPiso(); renderer.shadowMap.needsUpdate = true; }
    const f = [...camera.position.toArray(), camera.fov, y, W, H].map(v => v.toFixed(3)).join(), cambio = f !== firma || renderer.shadowMap.needsUpdate; firma = f; return cambio;
  }

  scene.traverse(o => { if (o.castShadow && o.material) o.material.shadowSide = THREE.DoubleSide; });
  medir();
  return {
    medir, encuadrar, renderer,
    avance(v) { p = v; },
    /** Avanza y dibuja si algo cambió, o si se lo piden por venir de la otra escena. */
    cuadro(dt, quieto, forzar) {
      if (intro.on) { intro.t += dt; if (intro.t > 2.5) intro.on = false; }
      const k = 1 - Math.exp(-dt * 4); mouse.sx += ((quieto ? 0 : mouse.x) - mouse.sx) * k; mouse.sy += ((quieto ? 0 : mouse.y) - mouse.sy) * k;
      if (forzar) renderer.shadowMap.needsUpdate = true;
      if (!aplicar() && !sucia && !forzar) return false;
      sucia = false; renderer.toneMapping = THREE.NoToneMapping; renderer.render(scene, camera); return true;
    },
    /** Si el equipo no llega, baja la resolución antes que la fluidez. */
    fluidez(dt) {
      if (dt > .03 && dt < .2) lento++; else lento = Math.max(0, lento - .5);
      if (lento > 40 && dpr > .9) { dpr = Math.max(.85, dpr * .8); renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); lento = 0; sucia = true; return true; }
      return false;
    },
    /** Dónde cae en pantalla la esquina alta del edificio. */
    punto() { const v = new THREE.Vector3(17, 13.5, 13).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; },
    /** Altura del horizonte en pantalla: ahí termina el degradado del cielo. */
    horizonte() { const v = camera.getWorldDirection(new THREE.Vector3()); v.y = 0; v.normalize().multiplyScalar(1400).add(camera.position); v.y = 0; return (1 - v.project(camera).y) / 2 * H; },
    saltarIntro() { intro.on = false; },
    mouse(x, y) { mouse.x = x / W * 2 - 1; mouse.y = y / H * 2 - 1; },
    info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, dpr })
  };
}
