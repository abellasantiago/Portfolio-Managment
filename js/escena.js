/* ==========================================================================
   La portada: Chaná I y su barrio al anochecer, con geometría real.
   El cursor es una luz: enciende las ventanas por donde pasa y se apagan de a
   poco. Al bajar amanece (uDia) y la ciudad se funde con el blanco de la página.
   ========================================================================== */
import * as THREE from 'three';

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

const NOCHE = new THREE.Color(0x9dbdb4), DIA = new THREE.Color(0xf4faf7);   // horizonte: mismos valores que --noche y --dia en style.css
const SUELO = new THREE.Color(0x0b2422), CALIDA = new THREE.Color(0xffc27a);
const LADO = 96, RADIO = 210;   // grilla de luz: celdas por lado y metros que cubre desde el centro

/* La cámara va de A a B según el scroll. pos/look en metros; x/y corren la escena en pantalla
   (en A, la altura de cámara y la y salen de encuadrar(), según dónde quede el nombre);
   sol: de dónde viene la luz; m: cambios en pantallas verticales. */
const VISTA_A = { pos: [74, 25, 104], look: [0, 7, 0], fov: 25, x: .12, y: 0, sol: [-34, 44, 78], m: { fov: 42, x: 0 } };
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

  const scene = new THREE.Scene(), fondo = NOCHE.clone();   // sin fondo: detrás de la maqueta se ve el nombre
  scene.fog = new THREE.Fog(NOCHE, 120, 420);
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
  const pisoColor = new THREE.Color();
  const emparejarPiso = () => {
    const E = [0, 0, 0], suma = (c, k) => { E[0] += c.r * k; E[1] += c.g * k; E[2] += c.b * k; };
    suma(hemi.color, hemi.intensity); [sol, ...cupula].forEach(l => suma(l.color, l.intensity * l.position.clone().normalize().y));
    pisoColor.copy(SUELO).lerp(fondo, dia);
    pisoM.color.setRGB(...['r', 'g', 'b'].map((c, i) => pisoColor[c] * Math.PI / E[i]));
  };
  /* De la noche (0) al día (1): cambian los colores de las luces, no su lugar, y así las sombras no se recalculan */
  let dia = 0; const _dia = DIA.clone().convertLinearToSRGB(), C = h => new THREE.Color(h);
  const tonos = [[sol, C(0x8fc4c4), .7, C(0xfff3e2), 1.75], [hemi, C(0x3f7f80), .5, C(0xffffff), 1.15], ...cupula.map(l => [l, C(0x5a9a9c), .55 / N, C(0xeaf1f6), 1.5 / N])];
  const tierra = [C(0x1b3f39), C(0xdfe8e4)];
  function amanecer(v) {
    dia = v; U.uDia.value = v;
    tonos.forEach(([l, a, i, b, j]) => { l.color.copy(a).lerp(b, v); l.intensity = lerp(i, j, v); });
    hemi.groundColor.copy(tierra[0]).lerp(tierra[1], v); fondo.copy(NOCHE).convertLinearToSRGB().lerp(_dia, v).convertSRGBToLinear(); scene.fog.color.copy(fondo); emparejarPiso();
  }

  /* --- La luz del cursor: una grilla en planta que se calienta al pasar y se enfría sola ------- */
  const calor = new Float32Array(LADO * LADO), pix = new Uint8Array(LADO * LADO), mapa = new THREE.DataTexture(pix, LADO, LADO, THREE.RedFormat);
  mapa.magFilter = mapa.minFilter = THREE.LinearFilter; mapa.unpackAlignment = 1; mapa.needsUpdate = true;
  const ondas = [], luzPos = new THREE.Vector3(0, 9, 0);
  const U = { uGrow: { value: 0 }, uOjo: { value: new THREE.Vector4(74, 25, 104, .04) },   // uOjo: cámara y tangente del alto permitido
    uDia: { value: 0 }, uMapa: { value: mapa }, uLuz: { value: luzPos }, uFuerza: { value: 0 }, uChana: { value: 0 }, uCalida: { value: CALIDA }, uCaja: { value: new THREE.Vector4() } };
  function calentar(dt, tibio) {
    const baja = Math.exp(-dt / 1.9), paso = 2 * RADIO / LADO, R = 40;
    for (let i = ondas.length; i--;) { const o = ondas[i]; o.r += dt * o.v; if (o.r > o.max) ondas.splice(i, 1); }
    for (let j = 0, k = 0; j < LADO; j++) for (let i = 0; i < LADO; i++, k++) {
      const x = (i + .5) * paso - RADIO, z = (j + .5) * paso - RADIO, dx = x - luzPos.x, dz = z - luzPos.z;
      let c = calor[k] * baja; const d = dx * dx + dz * dz;
      if (tibio && d < R * R) c = Math.max(c, (1 - Math.sqrt(d) / R) * 1.35 * tibio);
      for (const o of ondas) { const e = 1 - Math.abs(Math.hypot(x - o.x, z - o.z) - o.r) / 16; if (e > 0) c = Math.max(c, e * o.k); }
      calor[k] = c; pix[k] = Math.min(255, c * 255);
    }
    mapa.needsUpdate = true;
  }
  /** Suma la luz del cursor a un material. extra: GLSL que puede sumar a «brillo». */
  let serie = 0;
  function iluminar(m, extra = '') {
    const previo = m.onBeforeCompile, clave = 'luz' + serie++;
    m.onBeforeCompile = (s, r) => {
      previo.call(m, s, r); Object.assign(s.uniforms, U);
      s.vertexShader = 'varying vec3 vLw, vLn;\n' + s.vertexShader.replace('#include <fog_vertex>', `#include <fog_vertex>
        vec4 lw = vec4(transformed, 1.); vec3 ln = objectNormal;
        #ifdef USE_INSTANCING
          lw = instanceMatrix * lw; ln = mat3(instanceMatrix) * ln;
        #endif
        vLw = (modelMatrix * lw).xyz; vLn = ln;`);
      s.fragmentShader = `varying vec3 vLw, vLn; uniform vec3 uLuz, uCalida; uniform vec4 uCaja; uniform sampler2D uMapa; uniform float uDia, uFuerza, uChana;
        float calorEn(vec2 q) { return texture2D(uMapa, q / ${(2 * RADIO).toFixed(1)} + .5).r; }\n` + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 L = uLuz - vLw; float d2 = dot(L, L), noche = 1. - uDia;
          vec3 brillo = diffuseColor.rgb * uCalida * max(dot(normalize(vLn), L / sqrt(d2 + .01)) * .8 + .2, 0.) * uFuerza * 1.5 / (1. + d2 / 260.);
          ${extra}
          totalEmissiveRadiance += brillo * noche; }`);
    };
    m.customProgramCacheKey = () => clave;
    return m;
  }
  iluminar(pisoM, `vec2 q = max(max(uCaja.xy - vLw.xz, vLw.xz - uCaja.zw), 0.);
          brillo += uCalida * vec3(1., .8, .6) * (.42 * uChana * exp(-length(q) / 6.) + .1 * calorEn(vLw.xz));`);

  /* --- Barrio ------------------------------------------------------------------------------- */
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
      s.vertexShader = 'varying vec2 vU; flat varying float vS; flat varying vec2 vC;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n vU = uv; vS = aB.z; vC = aB.xy;');
      s.fragmentShader = `varying vec2 vU; flat varying float vS; flat varying vec2 vC;
        float azar(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= .955 + .045 * vS;
        if (vU.y > -.5) { float q = vU.y / 3.05, a = fwidth(q); float l = 1. - smoothstep(.02, .02 + a * 1.5, abs(fract(q + .5) - .5));
          diffuseColor.rgb *= (1. - .1 * l * (1. - smoothstep(.12, .4, a))) * mix(.86, 1., smoothstep(0., 6., vU.y)); }`);
    };
    // ventanas: cada una tiene su umbral; se enciende cuando la luz que pasa lo supera
    iluminar(m, `if (vU.y > .4) {
            vec2 g = vec2(vU.x / 2.1, vU.y / 3.05), c = floor(g), f = fract(g), a = fwidth(g); float cerca = 1. - smoothstep(.3, .75, max(a.x, a.y));
            float h = azar(c + vS * 91.7), t = calorEn(vC * .5 + vLw.xz * .5), fijo = step(h, .09), on = max(fijo * .8, smoothstep(h, h + .12, t));
            float an = mix(.3, .14, step(.6, fract(h * 53.)));   // hay ventanas angostas y anchas
            vec2 lo = vec2(an, .3), b = smoothstep(lo - a, lo + a, f) * (1. - smoothstep(1. - lo * vec2(1., .7) - a, 1. - lo * vec2(1., .7) + a, f)); float hoja = b.x * b.y;
            vec3 tono = mix(vec3(1., .4, .1), vec3(1., .68, .34), fract(h * 17.3));
            brillo = mix(brillo * (1. - hoja * .45), tono * (.55 + .6 * fract(h * 7.1)), on * mix(.3, hoja * (.7 + .5 * f.y) * (1. - .55 * smoothstep(-a.x, a.x, .035 - abs(f.x - .5)) * step(an, .2)), cerca) * mix(1., .35, smoothstep(14., 40., dot(vC, vec2(.6, .8))))); }`);
    const ciudad = new THREE.Mesh(geo, m); ciudad.castShadow = ciudad.receiveShadow = true; ciudad.frustumCulled = false;
    ciudad.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); ciudad.customDepthMaterial.onBeforeCompile = crecer;
    barrio.add(ciudad);
  }
  const nA = B.trees.length / 2, arboles = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshLambertMaterial({ color: 0xdde4dd }), nA), uArbol = { value: 1 };
  const achicar = s => { s.uniforms.uArbol = uArbol; s.vertexShader = 'uniform float uArbol;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed *= uArbol;'); };
  arboles.material.onBeforeCompile = achicar; iluminar(arboles.material); arboles.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); arboles.customDepthMaterial.onBeforeCompile = achicar;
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

  iluminar(mat.vidrio, `float s = vV.z * 1.06 - .04, on = max(smoothstep(s, s + .08, uChana), smoothstep(s, s + .15, calorEn(vLw.xz)) * .8);
          vec3 tono = mix(vec3(1., .5, .17), vec3(1., .72, .38), fract(vV.z * 13.7));
          brillo += tono * on * (1. - marco) * (.7 + .7 * vQ.y) * (.9 + .3 * fract(vV.z * 31.));`);
  iluminar(mat.ladrillo, 'brillo += diffuseColor.rgb * uCalida * .55 * uChana;'); iluminar(mat.losa, 'brillo += diffuseColor.rgb * uCalida * mix(.16, .5, step(abs(vLn.y), .5)) * uChana;'); iluminar(mat.baranda); iluminar(mat.muro, 'brillo += diffuseColor.rgb * uCalida * .55 * uChana;');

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
      iluminar(muros.material, 'brillo += diffuseColor.rgb * uCalida * .6 * uChana;');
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

  /* --- Faroles y autos: puntos de luz sobre las calles reales ---------------------------------------- */
  const caja = new THREE.Box3().setFromObject(edificio); U.uCaja.value.set(caja.min.x, caja.min.z, caja.max.x, caja.max.z);
  // resplandor: el aire tibio alrededor del edificio
  const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: lienzo(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#ffb066'); g.addColorStop(.35, '#7a4a22'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, w, w); }), blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, transparent: true, depthWrite: false, fog: false }));
  aura.position.set(-13, 9, -18); aura.scale.set(120, 56, 1); aura.renderOrder = 5; scene.add(aura);
  const nF = B.lamps.length / 2, viajes = B.lines.flatMap((l, i) => { const L = Math.hypot(l[2] - l[0], l[3] - l[1]); return L < 30 ? [] : Array.from({ length: Math.ceil(L / 70) }, (_, k) => ({ a: i % 2 ? l : [l[2], l[3], l[0], l[1]], L, u: hash(i * 9 + k * 31), v: (7 + hash(i + k * 5) * 5) / L })); });
  const nP = nF + viajes.length * 2, pPos = new Float32Array(nP * 3), pCol = new Float32Array(nP * 4), pg = new THREE.BufferGeometry();
  for (let i = 0; i < nF; i++) { pPos.set([B.lamps[i * 2], 5.2, B.lamps[i * 2 + 1]], i * 3); pCol.set([1, .74, .42, 5.5], i * 4); }
  viajes.forEach((_, i) => { pCol.set([1, .93, .8, 3], (nF + i * 2) * 4); pCol.set([1, .2, .12, 2.2], (nF + i * 2 + 1) * 4); });
  pg.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pg.setAttribute('aC', new THREE.BufferAttribute(pCol, 4));
  const luces = new THREE.Points(pg, new THREE.ShaderMaterial({
    transparent: true, premultipliedAlpha: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, uPx: { value: 1 } },
    vertexShader: 'attribute vec4 aC; uniform float uPx, uGrow; varying vec4 vC; void main() { vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = min(aC.w * uPx / -p.z, 90.); vC = vec4(aC.rgb, clamp(uGrow * 2. - 1., 0., 1.) * (1. - smoothstep(170., 320., -p.z))); }',
    fragmentShader: 'uniform float uDia; varying vec4 vC; void main() { float d = length(gl_PointCoord - .5) * 2.; float b = pow(max(1. - d, 0.), 2.6) * .75 + smoothstep(.2, .08, d); gl_FragColor = vec4(vC.rgb * b * vC.a * (1. - uDia), 0.); }'
  })); luces.frustumCulled = false; scene.add(luces);
  function circular(dt) {
    viajes.forEach((c, i) => {
      c.u = (c.u + dt * c.v) % 1; const [x0, z0, x1, z1] = c.a, k = (nF + i * 2) * 3, w = 3.6 / c.L;
      pPos[k] = lerp(x0, x1, c.u); pPos[k + 1] = .9; pPos[k + 2] = lerp(z0, z1, c.u);
      pPos[k + 3] = lerp(x0, x1, c.u - w); pPos[k + 4] = .9; pPos[k + 5] = lerp(z0, z1, c.u - w);
      const borde = Math.min(1, c.u * 12, (1 - c.u) * 12); pCol[(nF + i * 2) * 4 + 3] = 3 * borde; pCol[(nF + i * 2) * 4 + 7] = 2.2 * borde;
    });
    pg.attributes.position.needsUpdate = pg.attributes.aC.needsUpdate = true;
  }

  /* --- Estado vivo -------------------------------------------------------------------------------- */
  const mouse = { x: 0, y: 0, sx: 0, sy: 0, quieto: 99 }, intro = { t: 0, on: true, onda: false }, rayo = new THREE.Raycaster(), destino = new THREE.Vector3(), _p = new THREE.Vector3();
  let reloj = 0, sobre = false, chana = 0;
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
  /** Dónde toca el barrio el rayo del cursor; por encima del horizonte, lo más lejos que se ve. */
  function apuntar(x, y) {
    rayo.setFromCamera(new THREE.Vector2(x, -y), camera); const { origin: o, direction: d } = rayo.ray;
    const t = d.y < -.01 ? Math.min((7 - o.y) / d.y, 290) : 290; return _p.copy(d).multiplyScalar(t).add(o);
  }
  function luzViva(dt, q) {
    reloj += dt; mouse.quieto += dt;
    const sola = mouse.quieto > 4;   // sin cursor, la luz recorre el barrio sola
    if (sola) destino.set(Math.sin(reloj * .31) * 75 - 12, 9, Math.sin(reloj * .47 + 1) * 48 - 8); else { destino.copy(apuntar(mouse.x, mouse.y)); destino.y = 9; }
    const k = 1 - Math.exp(-dt * (sola ? 1.2 : 9)); luzPos.lerp(destino, k);
    const lista = clamp((intro.t - 1.6) / .8); U.uFuerza.value += ((q ? 0 : lista * (sola ? .75 : 1)) - U.uFuerza.value) * Math.min(1, dt * 4);
    if (!intro.onda && intro.t > 1.1) { intro.onda = true; ondas.push({ x: 0, z: 0, r: 0, v: 105, max: 230, k: 1 }); }
    chana += ((q ? .62 : lista * (sobre ? 1.05 : .6)) - chana) * Math.min(1, dt * 3.5); U.uChana.value = q ? .62 : chana;
    if (q) calor.fill(.42);
    calentar(q ? 0 : dt, q ? 0 : U.uFuerza.value); circular(q ? 0 : dt);
  }
  function aplicar() {
    const a = VISTA_A, b = VISTA_B, t = ease(clamp(p)), it = intro.on ? 1 - Math.pow(1 - clamp(intro.t / 2.4), 3) : 1;
    const m3 = f => get(a, f).map((v, i) => lerp(v, get(b, f)[i], t)), m1 = f => lerp(get(a, f), get(b, f), t);
    const look = new THREE.Vector3(...m3('look')), dir = m3('sol'), y = lerp(corre, b.y, t), pos = new THREE.Vector3(...m3('pos')); pos.y = lerp(ojoY, b.pos[1], t);
    sol.position.set(...dir).normalize().multiplyScalar(200);
    U.uGrow.value = it; const ka = clamp(it * 1.6 - .5); uArbol.value = Math.max(ka, .001); arboles.visible = ka > .01;
    const sph = new THREE.Spherical().setFromVector3(pos.sub(look));
    sph.theta += mouse.sx * .06 + (1 - it) * .15; sph.phi -= mouse.sy * .022; sph.radius *= 1 + (1 - it) * .14;
    camera.position.setFromSpherical(sph).add(look); camera.lookAt(look);
    scene.fog.near = sph.radius * .95; scene.fog.far = sph.radius + 175;
    camera.fov = m1('fov'); camera.setViewOffset(W, H, -m1('x') * W, -y * H, W, H); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    luces.material.uniforms.uPx.value = H * dpr / (2 * Math.tan(camera.fov * Math.PI / 360)); luces.visible = aura.visible = dia < .98; aura.material.color.setScalar(.26 * U.uChana.value * (1 - dia));
    // las sombras se recalculan solo si se movió el sol o la geometría
    const fs = [dir.map(v => v.toFixed(1)), it.toFixed(3)].join(); if (fs !== firmaSol) { firmaSol = fs; amanecer(dia); renderer.shadowMap.needsUpdate = true; }
    const f = [...camera.position.toArray(), camera.fov, y, W, H].map(v => v.toFixed(3)).join(), cambio = f !== firma || renderer.shadowMap.needsUpdate; firma = f; return cambio;
  }

  scene.traverse(o => { if (o.castShadow && o.material) o.material.shadowSide = THREE.DoubleSide; });
  medir();
  return {
    medir, encuadrar, renderer,
    /** p: recorrido de la cámara; d: de la noche (0) al día (1). */
    avance(v, d) { p = v; if (d !== dia) { amanecer(d); sucia = true; } },
    /** Avanza y dibuja si algo cambió, o si se lo piden por venir de la otra escena. */
    cuadro(dt, quieto, forzar) {
      if (intro.on) { intro.t += dt; if (intro.t > 2.5) intro.on = false; }
      const k = 1 - Math.exp(-dt * 4); mouse.sx += ((quieto ? 0 : mouse.x) - mouse.sx) * k; mouse.sy += ((quieto ? 0 : mouse.y) - mouse.sy) * k;
      if (forzar) renderer.shadowMap.needsUpdate = true;
      const cambio = aplicar(), viva = !quieto && dia < .98;
      if (viva || (quieto && !chana)) { luzViva(dt, quieto); if (quieto) { chana = .62; sucia = true; } }
      if (!viva && !cambio && !sucia && !forzar) return false;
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
    saltarIntro() { intro.on = false; intro.t = 9; },
    mouse(x, y) { mouse.x = x / W * 2 - 1; mouse.y = y / H * 2 - 1; mouse.quieto = 0; },
    /** ¿El cursor está sobre Chaná I? Entonces se enciende entero. */
    sobreChana(v = true) { if (v) rayo.setFromCamera(new THREE.Vector2(mouse.x, -mouse.y), camera); return sobre = v && dia < .5 && rayo.ray.intersectsBox(caja); },
    /** Un toque en la ciudad: las luces se prenden en un anillo que se abre. */
    onda(x, y) { const q = apuntar(x / W * 2 - 1, y / H * 2 - 1); if (ondas.length < 4) ondas.push({ x: q.x, z: q.z, r: 0, v: 85, max: 170, k: 1.1 }); },
    info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, dpr })
  };
}
