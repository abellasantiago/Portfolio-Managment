/* La sala: una nave de hormigón que se camina con el scroll, de la mañana a la puesta de sol. */
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { crearChana, ORDEN } from './chana.js';
import { crearPost } from './post.js';
import { A as ASSETS, PERFIL, RESUMEN, TRABAJOS, ESTUDIOS, APTITUDES, MAIL } from './contenido.js';
import { $, $$, clamp, lerp, suave, quieto, chico, raiz, puntero, lectura, marcar, bucle, listo, fallo, abrirDemo, SECCIONES } from './nucleo.js';
import { recorrido } from './recorrido.js';
import { RUIDO, MADERA, ambientar, texturaHormigon, letras, unir, pintura, olivo } from './materia.js';

const NEGRO = '#1c1916', ROJO = '#c8391a', V = (...a) => new THREE.Vector3(...a);
/* Planta. Se avanza hacia -z; los muros alternan el paso a un lado y al otro */
const MUROS = [
  { id: 'inicio', x: 0, z: 0, ancho: 9.6, alto: 6.4, mira: [0, 2.02], cam: [0, 1.62, 10.6], paso: 5.9 },
  { id: 'perfil', x: -1.9, z: -15, ancho: 8.6, alto: 5.2, mira: [-1.5, 2.45], cam: [-1.1, 1.7, -6.7], paso: 4.4 },
  { id: 'experiencia', x: 1.9, z: -31, ancho: 8.8, alto: 5.75, mira: [1.8, 2.72], cam: [1.2, 1.75, -22.6], paso: -4.4 },
  { id: 'proyectos', x: -1.2, z: -49, ancho: 10, alto: 6.2, mira: [-1.75, 2.45], cam: [-2.3, 1.72, -38.3], paso: 5.6 },
  { id: 'educacion', x: 1.9, z: -65, ancho: 8.6, alto: 5.2, mira: [1.6, 2.5], cam: [1.1, 1.7, -56.6], paso: -4.4 },
  { id: 'aptitudes', x: -1.9, z: -81.4, ancho: 9, alto: 5.2, mira: [-1.7, 2.3], cam: [-1.3, 1.7, -71.6], paso: 4.6 },
  { id: 'contacto', x: 0, z: -97, mira: [0, 1.95], cam: [0, 1.62, -87.2] }
];

async function crear() {
  const canvas = $('.mundo'), renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(46, 1, .15, 420), tarde = { value: 0 }, uT = { value: 0 }, dirSol = { value: V(-.42, .8, .34).normalize() };
  const progreso = v => { const n = $('[data-avance]'); if (n) n.style.transform = `scaleX(${v})`; }; progreso(.05);
  const [ttf] = await Promise.all([new TTFLoader().loadAsync('https://cdn.jsdelivr.net/npm/@fontsource/archivo@5/files/archivo-latin-700-normal.woff'), ...['400', '600', '700'].map(p => document.fonts.load(`${p} 40px Archivo`))]); const fuente = new Font(ttf); progreso(.2);

  /* Cielo: mediodía limpio al empezar, sol bajo sobre el río al final */
  const cieloM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { tarde, dirSol }, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position.z = gl_Position.w * .99999; }',
    fragmentShader: `varying vec3 d; uniform float tarde; uniform vec3 dirSol; ${RUIDO}
      void main(){ vec3 r = normalize(d); float y = max(r.y, 0.);
        vec3 a = mix(vec3(.62, .68, .68), vec3(.23, .44, .62), smoothstep(0., .4, y)); a = mix(a, vec3(.08, .24, .47), smoothstep(.35, 1., y));
        vec3 b = mix(vec3(.93, .50, .23), vec3(.62, .43, .40), smoothstep(0., .2, y)); b = mix(b, vec3(.17, .27, .42), smoothstep(.14, .7, y));
        vec3 c = mix(a, b, tarde); float s = max(dot(r, dirSol), 0.); c += vec3(1., .55, .22) * (pow(s, 14.) * .5 + pow(s, 160.) * 1.4 + smoothstep(.9993, .9997, s) * 9.) * tarde;
        vec2 q = r.xz / (y + .18); float n = fbm(q * vec2(.7, 1.6) + 3.); c = mix(c, mix(vec3(.86, .85, .82), vec3(1., .62, .38), tarde), smoothstep(.46, .82, n) * mix(.55, .5, tarde) * smoothstep(.015, .16, y)); gl_FragColor = vec4(c, 1.); }` });
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(350, 40, 20), cieloM); scene.add(cielo);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .3;

  const tx = texturaHormigon(renderer, 3), liso = texturaHormigon(renderer, 5, { perforado: false, fuerza: .65 }), terso = texturaHormigon(renderer, 9, { perforado: false, juntas: false, fuerza: .7 }), M = 2.4;
  const mat = (o = {}, panel = true) => ambientar(new THREE.MeshStandardMaterial({ ...tx, roughness: .88, envMapIntensity: .5, ...o }), { hormigon: true, panel });
  const gris = mat(), claro = mat({ color: 0xfffaf2, ...liso }), pared = mat({ color: 0xfffaf2, ...terso }, false), oxido = mat({ color: 0xc23f1f, ...terso, roughness: .95 }, false), techoM = mat({ color: 0xe6e0d8 }), piedra = mat({ color: 0x8d857b, ...liso });
  const lisoM = (color, o = {}) => ambientar(new THREE.MeshStandardMaterial({ color, roughness: .62, envMapIntensity: .6, ...o }), { clave: 'liso' });
  const geoCaja = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, nn = g.attributes.normal, p = g.attributes.position; for (let i = 0; i < uv.count; i++) { const X = p.getX(i) + x, Y = p.getY(i) + y, Z = p.getZ(i) + z, ax = Math.abs(nn.getX(i)), ay = Math.abs(nn.getY(i)); uv.setXY(i, (ax > .5 ? Z : X) / M, (ay > .5 ? Z : Y) / M); } return g; };
  const caja = (w, h, d, x, y, z, m = gris, padre = scene) => { const e = new THREE.Mesh(geoCaja(w, h, d, x, y, z), m); e.position.set(x, y, z); e.castShadow = e.receiveShadow = true; padre.add(e); return e; };

  /* Nave: 14 m de ancho y 6,4 de alto, con vigas, un lucernario sobre cada muro y un patio a cielo abierto */
  const L = 7, ALTO = 6.4, FIN = -96;
  for (const [a, b] of [[15, -36], [-52.5, FIN]]) for (const s of [-1, 1]) caja(.4, ALTO, a - b, s * (L + .2), ALTO / 2, (a + b) / 2);
  for (const s of [-1, 1]) caja(.4, 3.6, 16.5, s * (L + 3.4), 1.8, -44.25); for (const z of [-36, -52.5]) for (const s of [-1, 1]) caja(3.6, ALTO, .4, s * (L + 1.8), ALTO / 2, z);
  caja(14.8, ALTO, .4, 0, ALTO / 2, 15.2);
  let z0 = 15.4; const tramos = [], vigasZ = []; for (const [a, b] of [[3.6, .45], [-11.6, -13.8], [-27.6, -29.8], [-36.2, -52.3], [-61.6, -63.8], [-77.6, -79.8]]) { tramos.push([z0, a]); z0 = b; } tramos.push([z0, FIN]);
  for (const [a, b] of tramos) { caja(14.8, .45, a - b, 0, ALTO + .225, (a + b) / 2, techoM); const n = Math.max(1, Math.round((a - b) / .8)); for (let i = 0; i <= n; i++) vigasZ.push(lerp(a - .06, b + .06, i / n)); }
  { const mv = ambientar(new THREE.MeshStandardMaterial({ color: 0x8c6444, roughness: .7, envMapIntensity: .5 }), { clave: 'madera', color: MADERA }), v = new THREE.InstancedMesh(new THREE.BoxGeometry(14, .36, .11), mv, vigasZ.length), o = new THREE.Object3D(); vigasZ.forEach((z, i) => { o.position.set(0, ALTO - .18, z); o.updateMatrix(); v.setMatrixAt(i, o.matrix); }); v.castShadow = v.receiveShadow = true; v.computeBoundingSphere(); scene.add(v); }
  /* Una línea de luz al pie de los muros largos */
  { const luz = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.1, 1.05) }); for (const [a, b] of [[15, -36], [-52.5, FIN]]) for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(.03, .035, a - b), luz); e.position.set(s * (L - .015), .03, (a + b) / 2); scene.add(e); } }
  for (const m of MUROS) if (m.alto) caja(m.ancho, m.alto, .5, m.x, m.alto / 2, m.z - .25, { proyectos: oxido, inicio: claro }[m.id] || pared);
  const maderaM = ambientar(new THREE.MeshStandardMaterial({ color: 0x8c6444, roughness: .6, envMapIntensity: .5 }), { clave: 'madera', color: MADERA }), banco = (x, z) => { caja(4.2, .1, .62, x, .43, z, maderaM); for (const s of [-1.6, 1.6]) caja(.18, .38, .56, x + s, .19, z, piedra); }; banco(-3.6, -28.6); banco(-4.1, -62.4);

  /* Patio: espejo de agua y un olivo que mancha de sombra el muro rojo */
  const AG = { x0: -9.9, x1: -5.3, z0: -44.9, z1: -37.2 }; for (const [w, d, x, z] of [[AG.x1 - AG.x0 + .5, .25, (AG.x0 + AG.x1) / 2, AG.z1 + .125], [AG.x1 - AG.x0 + .5, .25, (AG.x0 + AG.x1) / 2, AG.z0 - .125], [.25, AG.z1 - AG.z0, AG.x1 + .125, (AG.z0 + AG.z1) / 2]]) caja(w, .16, d, x, .08, z, piedra);
  const arbol = olivo(uT, chico ? 2600 : 11000); arbol.position.set(-8.25, .3, -46.7); arbol.rotation.y = 1.1; arbol.scale.setScalar(1.15); scene.add(arbol); const copas = [[-2.6, 4.9, -11.7, 1], [.3, 4.9, -61.7, 1], [2.5, 3.2, 2.7, .78]].map(([x, y, z, e], i) => { const c = arbol.children[1].clone(); c.position.set(x, y, z); c.rotation.y = i * 2.1; c.scale.setScalar(e); scene.add(c); return c; });
  caja(1.7, .5, 1.5, -8.25, .2, -46.7, piedra); const tierra = caja(1.5, .02, 1.3, -8.25, .455, -46.7, lisoM(0x3a2d22, { roughness: 1 })); tierra.castShadow = false;

  /* Piso pulido: el reflejo se desenfoca con la distancia; en el espejo de agua queda nítido y se mueve */
  const RECT = `float agua(vec2 p){ return step(${AG.x0.toFixed(2)}, p.x) * step(p.x, ${AG.x1.toFixed(2)}) * step(${AG.z0.toFixed(2)}, p.y) * step(p.y, ${AG.z1.toFixed(2)}); }`;
  const espejo = new Reflector(new THREE.PlaneGeometry(22, 118), { textureWidth: 1024, textureHeight: 1024, clipBias: .003, multisample: 0, shader: { name: 'piso', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uT: { value: 0 }, ojo: { value: V() } },
    vertexShader: 'uniform mat4 textureMatrix; varying vec4 v; varying vec3 w; void main(){ v = textureMatrix * vec4(position, 1.); w = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uT; uniform vec3 ojo; varying vec4 v; varying vec3 w; ${RUIDO} ${RECT}
      void main(){ vec2 q = v.xy / v.w; float a = agua(w.xz); vec3 c = vec3(0.);
        if (a > .5) { float o = n2(w.xz * 1.7 + uT * .32) + n2(w.xz * vec2(3.4, 2.6) - uT * .4) * .5 - .75; q += o * vec2(.004, .014); vec3 r = normalize(ojo - w); float f = mix(.35, 1., pow(1. - r.y, 3.)); c = mix(vec3(.035, .075, .07), texture2D(tDiffuse, q).rgb, f); }
        else { for (int i = 0; i < 8; i++) { float k = (float(i) + .5) / 8., an = float(i) * 2.4; c += min(textureLod(tDiffuse, q + vec2(cos(an), sin(an) * 1.9) * .0072 * sqrt(k), 2.1).rgb, vec3(1.1)); } c *= .125; }
        gl_FragColor = vec4(c, 1.); }` } });
  { const e = espejo.getRenderTarget().texture; e.generateMipmaps = true; e.minFilter = THREE.LinearMipmapLinearFilter; }
  { const refleja = espejo.onBeforeRender; espejo.onBeforeRender = (...a) => { if (dibujos % 2 === 0 || manual) refleja.apply(espejo, a); }; } espejo.rotation.x = -Math.PI / 2; espejo.position.set(0, -.012, -42); scene.add(espejo);
  const pisoG = new THREE.PlaneGeometry(22, 118); { const uv = pisoG.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 22 / 3.6, uv.getY(i) * 118 / 3.6); }
  const piso = new THREE.Mesh(pisoG, ambientar(new THREE.MeshStandardMaterial({ map: liso.map, color: 0xbdb5aa, roughness: .7, transparent: true, envMapIntensity: .3 }), { clave: 'piso', extraF: RECT, color: 'float fr = pow(1. - abs(dot(normalize(vViewPosition), normalize(vNormal))), 2.2); diffuseColor.rgb *= mix(.88, 1.08, fbm(wP.xz * .5)); diffuseColor.a = mix(.95, .5, fr) * (1. - agua(wP.xz));' })); piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, -42); piso.receiveShadow = true; scene.add(piso);

  /* El río, con el sol encima */
  const rio = new THREE.Mesh(new THREE.PlaneGeometry(800, 400), new THREE.ShaderMaterial({ uniforms: { uT, ojo: { value: camera.position }, tarde, dirSol }, vertexShader: 'varying vec3 w; void main(){ w = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }',
    fragmentShader: `varying vec3 w; uniform float uT, tarde; uniform vec3 ojo, dirSol; ${RUIDO}
      void main(){ float d = distance(w, ojo); vec2 p = w.xz; float a = n2(p * vec2(.5, 2.) + vec2(uT * .3, uT * .7)), b = n2(p * vec2(1.6, 5.) - vec2(uT * .5, 0.)); vec3 N = normalize(vec3((a - .5) * .22, 1., (b - .5) * .3 + (a - .5) * .14)), v = normalize(ojo - w), r = reflect(-v, N); r.y = abs(r.y);
        vec3 bajo = mix(vec3(.50, .56, .56), vec3(.80, .44, .24), tarde), alto = mix(vec3(.16, .33, .48), vec3(.30, .30, .38), tarde); vec3 c = mix(bajo, alto, smoothstep(0., .5, r.y)) * mix(.62, .95, pow(1. - max(v.y, 0.), 5.));
        float s = max(dot(r, dirSol), 0.); c += vec3(1., .56, .26) * (pow(s, 90.) * 2.6 + pow(s, 700.) * 9.) * tarde; c = mix(c, mix(vec3(.62, .68, .68), vec3(.93, .52, .26), tarde), smoothstep(110., 330., d)); gl_FragColor = vec4(c, 1.); }` })); rio.rotation.x = -Math.PI / 2; rio.position.set(0, -.6, FIN - 202); scene.add(rio); caja(22, .6, 6, 0, -.36, FIN - 1, claro);

  /* Sol */
  const sol = new THREE.DirectionalLight(0xfff5ea, 5.6); sol.castShadow = true; sol.shadow.mapSize.setScalar(chico ? 2048 : 4096); sol.shadow.bias = -.0003; sol.shadow.normalBias = .02; sol.shadow.radius = 2.4; Object.assign(sol.shadow.camera, { left: -17, right: 17, top: 23, bottom: -23, near: 2, far: 96 }); const hemi = new THREE.HemisphereLight(0xeaf0f4, 0xcdc4b8, 2.35); scene.add(sol, sol.target, hemi);
  const SOL0 = V(-.42, .8, .34).normalize(), SOL1 = V(-.2, .2, -.96).normalize(), cSol0 = new THREE.Color(0xfff5ea), cSol1 = new THREE.Color(0xff9a52);

  /* Portada: el nombre en volumen sobre un escalón, delante del retrato */
  const rojoM = lisoM(ROJO, { roughness: .55 }), negroM = lisoM(NEGRO, { roughness: .6 }), blancoM = lisoM('#f7f1e8', { roughness: .7 }), nombre = new THREE.Group(), saludo = new THREE.Group(), sueltas = (e, g) => { e.geometry.computeBoundingBox(); const b = e.geometry.boundingBox; e.userData = { c: new THREE.Vector3((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, 0), z: e.position.z, y: e.position.y, v: 0 }; g.add(e); }, secos = MUROS.map(() => []), relieves = MUROS.map(() => []);
  if (!chico) {
    caja(9.6, .3, 1.5, 0, .15, .75, claro); const l = letras(fuente, 'Santiago Abella', 1.17, .2, -.035, .008), esc = 8.5 / l.ancho; l.partes.forEach(({ g, x }) => { const e = new THREE.Mesh(g, rojoM); e.castShadow = e.receiveShadow = true; e.position.set(x * esc - 4.25, .305, 1.42); e.scale.setScalar(esc); sueltas(e, nombre); }); scene.add(nombre);
    const foto = await new THREE.TextureLoader().loadAsync(ASSETS + 'img/santiago-abella-recorte.webp'); foto.colorSpace = THREE.SRGBColorSpace; foto.anisotropy = 8;
    const retrato = new THREE.Mesh(new THREE.PlaneGeometry(2.95, 4.097), ambientar(new THREE.MeshStandardMaterial({ map: foto, alphaTest: .42, alphaToCoverage: true, side: THREE.DoubleSide, roughness: .9, envMapIntensity: .3 }), { clave: 'retrato', color: 'float gr = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb = mix(vec3(gr), vec3(gr) * vec3(1.06, .99, .9), .8) * 1.12;' })); retrato.position.set(0, .3 + 2.04, .82); retrato.castShadow = retrato.receiveShadow = true; scene.add(retrato);
  }
  progreso(.35);

  /* Títulos en relieve y textos pintados */
  const pegar = (n, e, x, y, z = .006, padre) => { const m = MUROS[n]; e.position.set((padre ? 0 : m.x - (m.ancho || 0) / 2) + x, y, (padre ? 0 : m.z) + z); (padre || scene).add(e); if (e.userData.uSeca) secos[n].push(e.userData.uSeca); return e; };
  const titulo = (n, t, x, y, cuerpo, m = negroM, fondo = .09) => { const e = new THREE.Mesh(unir(letras(fuente, t, cuerpo, 1, -.03, 0)), m); e.scale.z = .001; e.userData.fondo = fondo; e.castShadow = true; relieves[n].push(e); return pegar(n, e, x, y, 0); };
  const tocables = [], accion = (malla, o) => { malla.userData.toque = o; tocables.push(malla); return malla; }; const zonaT = (w, h, x, y, z, o, padre = scene) => { const e = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ visible: false })); e.position.set(x, y, z); padre.add(e); return accion(e, o); };
  const foco = { v: 0, a: 0, p: V() }, acercarse = id => { if (chico || quieto()) return abrirDemo(id); if (foco.a) return; foco.p.set(...(id === 'chana' ? [-3.35, 1.55, -46.3] : [1.35, 2.62, -49])); foco.a = 1; setTimeout(() => { abrirDemo(id); foco.a = 0; }, 620); };
  const filas = []; let abierto = -1; const estelas = [], maqueta = new THREE.Group(); let chana, web, vis = 1;
  if (!chico) {
    pegar(0, pintura(2.9, 1.3, p => p.texto('Licenciado en Dirección de Empresas', 0, .32, .31, { peso: 700, max: 2.7, inter: 1.12, tr: -.02 })), .55, 3.36); pegar(0, pintura(2.6, 1.6, p => p.texto(RESUMEN, 0, .2, .185, { max: 2.5, inter: 1.36 })), 7.05, 3.32);

    titulo(1, 'Perfil', .68, 3.72, 1.16); pegar(1, pintura(7.4, 2.9, p => { const y = p.texto(PERFIL[0].replace(/\u00a0/g, ' '), 0, .3, .28, { max: 7.2, inter: 1.34, tr: -.012 }); p.texto(PERFIL[1], 0, y + .14, .28, { max: 7.2, inter: 1.34, tr: -.012 }); }), .74, 3.24);

    titulo(2, 'Experiencia', .7, 4.55, .98); const lista = new THREE.Group(); lista.position.set(MUROS[2].x - 4.4 + .78, 4.2, MUROS[2].z); scene.add(lista);
    TRABAJOS.forEach((t, i) => {
      const cab = pintura(7.2, .78, p => { p.linea(0, 0, 7.2, .012); p.texto(t.fecha, 0, .3, .165, { a: .82 }); p.texto(t.puesto, 1.62, .315, .225, { peso: 700, tr: -.02 }); p.texto(t.lugar, 1.62, .57, .165, { a: .82 }); }); cab.position.z = .006; lista.add(cab); secos[2].push(cab.userData.uSeca);
      const renglones = [], det = pintura(7.2, 1.95, p => { let y = .16; for (const s of t.items) { renglones.push(y); y = p.texto(s, 1.8, y, .148, { max: 5.27, inter: 1.24 }) + .068; } }, { color: '#2a2521' }); det.position.z = .006; lista.add(det);
      const vin = pintura(7.2, 1.95, p => renglones.forEach(y => p.linea(1.625, y - .057, .078, .017)), { color: NEGRO }); det.add(vin);
      const mas = new THREE.Group(); for (const [w, h] of [[.25, .036], [.036, .25]]) mas.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), rojoM)); mas.position.z = .012; lista.add(mas);
      const y = { v: 0 }; filas.push({ cab, det, vin, mas, y, ab: 0, so: 0 }); accion(cab, { fn: () => { abierto = abierto === i ? -1 : i; }, en: 2, fila: i });
    });

    titulo(4, 'Educación', .66, 3.86, 1.1); pegar(4, pintura(7.4, 3.3, p => ESTUDIOS.forEach((e, i) => { const y = i * 1.04; p.linea(0, y, 7.2, .012); p.texto(e.fecha, 0, y + .36, .19, { a: .82 }); p.texto(e.titulo, 1.75, y + .375, .3, { peso: 700, tr: -.02 }); p.texto(e.lugar + (e.nota ? `. ${e.nota}` : ''), 1.75, y + .68, .185, { a: .86 }); })), .74, 3.42);

    /* Aptitudes: cinco estelas, una por área */
    titulo(5, 'Aptitudes', .42, 4.02, 1.04); APTITUDES.forEach((a, i) => { const g = new THREE.Group(), an = 1.56; g.position.set(MUROS[5].x - 4.12 + i * 1.72 + an / 2 - .16, 0, MUROS[5].z + 1.25); scene.add(g); const c = caja(an, 3, .3, 0, 1.5, 0, pared, g); accion(c, { en: 5, sobre: i }); const guiones = [], p = pintura(an, 2.8, q => { const y = q.texto(a.area, .13, .36, .205, { peso: 700, tr: -.03 }); q.linea(.13, y - .15, an - .26, .01, .8); let k = y + .14; for (const s of a.items) { guiones.push(k); k = q.texto(s, .262, k, .142, { max: an - .38, inter: 1.2 }) + .075; } }), gu = pintura(an, 2.8, q => guiones.forEach(y => q.linea(.13, y - .055, .075, .016)), { color: NEGRO }); gu.position.set(-an / 2, 2.9, .157); g.add(gu); secos[5].push(gu.userData.uSeca); p.position.set(-an / 2, 2.9, .157); g.add(p); secos[5].push(p.userData.uSeca); estelas.push({ g, z: g.position.z, v: 0 }); });

    /* Contacto: el muelle, el nombre de la charla contra el sol */
    const Z = MUROS[6].z; caja(9.8, 1.5, .6, 0, .75, Z - .3, claro); const lh = letras(fuente, 'Hablemos', 1.62, .24, -.035, .008); lh.partes.forEach(({ g, x }) => { const e = new THREE.Mesh(g, rojoM); e.castShadow = true; e.position.set(x - lh.ancho / 2, 1.52, Z - .42); sueltas(e, saludo); }); scene.add(saludo);
    const dato = (t, r, x, y, w, href) => { const e = pintura(w, .5, p => { p.texto(t, 0, .15, .125, { a: .78 }); p.texto(r, 0, .36, .165, { peso: 600 }); if (href) p.linea(0, .4, p.ancho(r, .165, 600), .01); }); e.position.set(x, y, Z + .006); scene.add(e); secos[6].push(e.userData.uSeca); if (href) accion(e, { href, en: 6 }); };
    const correo = pintura(6.4, .62, p => { p.texto(MAIL, 0, .42, .42, { peso: 700, tr: -.035 }); p.linea(.02, .5, p.ancho(MAIL, .42, 700, -.035) - .02, .02); }); correo.position.set(-4.45, 1.28, Z + .006); scene.add(correo); secos[6].push(correo.userData.uSeca); accion(correo, { href: `mailto:${MAIL}`, en: 6, rotulo: () => 'Escribirme' });
    const frase = pintura(2.6, .8, p => p.texto('Estoy abierto a nuevas oportunidades. Escribime y coordinamos una charla.', 0, .17, .155, { max: 2.45, inter: 1.3 })); frase.position.set(2.0, 1.3, Z + .006); scene.add(frase); secos[6].push(frase.userData.uSeca);
    dato('LinkedIn', 'in/santiagoabella', -4.45, .58, 2.3, 'https://www.linkedin.com/in/santiagoabella/'); dato('Teléfono', '+598 94 388 662', -1.6, .58, 2.3, 'tel:+59894388662'); dato('Ubicación', 'Montevideo, Uruguay', 2.0, .58, 2.4);
  }

  /* Proyectos: la maqueta sobre su base y una pantalla con el sitio recorriéndose */
  const mz = MUROS[3].z; const BX = -3.35, BZ = mz + 2.7; caja(3.3, 1.02, 1.95, BX, .51, BZ, claro);
  chana = await crearChana({ avance: v => progreso(.4 + v * .5) }); maqueta.add(chana.grupo); chana.grupo.scale.setScalar(.09); maqueta.position.set(BX, 1.025, BZ); scene.add(maqueta);
  web = await new THREE.TextureLoader().loadAsync(ASSETS + 'img/proyectos/sitio-escritorio.webp'); web.colorSpace = THREE.SRGBColorSpace; web.anisotropy = 12; const pw = 3.9, ph = 2.34; vis = (ph / pw) * (1360 / 4023); web.repeat.set(1, vis);
  const PX = 1.35, PY = 2.62, marco = new THREE.Mesh(new THREE.BoxGeometry(pw + .08, ph + .08, .1), lisoM('#14110f', { roughness: .35 })); marco.position.set(PX, PY, mz + .07); marco.castShadow = true; const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: web })); pantalla.position.set(PX, PY, mz + .125); scene.add(marco, pantalla);
  if (!chico) {
    titulo(3, 'Proyectos', .62, 4.62, 1.18, blancoM, .1);
    const pl = pintura(3.1, .95, p => { p.texto('Showroom 3D de Chaná I', 0, .26, .235, { peso: 700, tr: -.02 }); p.texto('Un recorrido 3D para vender un edificio antes de construirlo.', 0, .47, .14, { max: 3.05, inter: 1.24 }); p.texto('Abrir la demo', 0, .855, .15, { peso: 700 }); p.linea(0, .885, p.ancho('Abrir la demo', .15, 700), .012); }); pl.position.set(BX - 1.5, .96, BZ + .981); scene.add(pl); secos[3].push(pl.userData.uSeca);
    const ps = pintura(3.9, .95, p => { p.texto('Sitio web de Estudio 21', 0, .24, .235, { peso: 700, tr: -.02 }); p.texto('El sitio del estudio, rehecho para publicar de forma simple.', 0, .48, .15, { max: 3.9 }); p.texto('Abrir la demo', 0, .8, .15, { peso: 700 }); p.linea(0, .83, p.ancho('Abrir la demo', .15, 700), .012); }, { color: '#fbf3ea' }); ps.position.set(PX - pw / 2, 1.36, mz + .006); scene.add(ps); secos[3].push(ps.userData.uSeca);
    const abrirC = { fn: () => acercarse('chana'), rotulo: () => 'Abrir la demo', en: 3, cual: 'chana' }, abrirS = { fn: () => acercarse('sitio'), rotulo: () => 'Abrir la demo', en: 3, cual: 'sitio' }; const vol = new THREE.Mesh(new THREE.BoxGeometry(3.3, 2.9, 1.95), new THREE.MeshBasicMaterial({ visible: false })); vol.position.set(BX, 1.45, BZ); scene.add(vol); accion(vol, abrirC); accion(pantalla, abrirS); accion(marco, abrirS); zonaT(pw, .95, PX, .89, mz + .02, abrirS);
  } else { document.documentElement.classList.add('plano'); $('#proyectos .cartelas').prepend(...$('.placa').children); }
  $$('[data-ir]').forEach(b => { b.onclick = () => acercarse(b.dataset.ir); });

  /* Recorrido: se camina hasta cada muro y después se lo rodea por el lado libre */
  const ids = MUROS.map(m => m.id), viaje = chico ? null : recorrido(ids), leer = viaje ? viaje.leer : lectura(undefined, .34), pos = V(), mira = V(), A = V(), B = V(), PA = V(), miraS = V(0, 2, 0), COL = new THREE.Color();
  /* Un solo camino para toda la sala, sin quiebres. Se mide en metros: a igual avance, igual distancia */
  const puntos = MUROS.flatMap((m, i) => { const s = MUROS[i + 1], l = m.paso, c = V(...m.cam); return s ? [c, V(lerp(m.cam[0], l, .7), 1.66, m.z + 3.9), V(l, 1.64, m.z - .3), V(lerp(l, s.cam[0], .3), 1.66, m.z - 3.4)] : [c]; });
  const camino = new THREE.CatmullRomCurve3(puntos, false, 'centripetal'), NT = MUROS.length - 1; camino.arcLengthDivisions = NT * 600; const metros = camino.getLengths(), total = metros[NT * 600], parada = MUROS.map((_, i) => metros[i * 600]), ritmoP = parada.map((p, i) => ((parada[i + 1] ?? p) - (parada[i - 1] ?? p)) / (i && i < NT ? 2 : 1));
  const enMetros = u => { u = clamp(u, 0, NT); const i = Math.min(NT - 1, Math.floor(u)), f = u - i, f2 = f * f, f3 = f2 * f; return ((2 * f3 - 3 * f2 + 1) * parada[i] + (f3 - 2 * f2 + f) * ritmoP[i] + (3 * f2 - 2 * f3) * parada[i + 1] + (f3 - f2) * ritmoP[i + 1]) / total; },
    enCamino = (u, v) => camino.getPointAt(clamp(enMetros(u)), v), suave5 = t => (t = clamp(t), t * t * t * (t * (t * 6 - 15) + 10));
  /* Lo que no hace falta en el reflejo del piso: hojas sobre el techo y el modelo detallado */
  for (const g of [...copas, maqueta]) g.traverse(o => o.layers.set(1)); camera.layers.enable(1);
  const post = crearPost(renderer, { sol, chico, radio: .7, claros: [2, -12.7, -28.7, -62.7, -78.7], aire: .024, resplandor: .16, vineta: .16, contraste: 1.12, saturacion: 1.08, exposicion: 1.06 });
  let W = 1, H = 1; const medir = () => { W = raiz.clientWidth; H = canvas.clientHeight; post.medir(W, H, Math.min(devicePixelRatio, chico ? 1.6 : 2)); }; medir(); addEventListener('resize', medir);

  /* Tocar: cursor con rótulo, estelas que avanzan, maqueta que se abre */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), cursor = $('[data-cursor]'), cur = { x: 0, y: 0, a: 0 }; let sobre = null, seccion = 0, tick = 0, dibujos = 0, ultimo = -1;
  const apuntar = (x, y) => { ndc.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(ndc, camera); const h = ray.intersectObjects(tocables, false).find(q => q.object.userData.toque.en === seccion); return h?.object.userData.toque || null; };
  const libre = e => !e.target.closest('a, button, dialog, summary, .plano-sala');
  addEventListener('click', e => { if (!libre(e)) return; const q = apuntar(e.clientX, e.clientY); if (!q) return; if (q.href) { if (q.href.startsWith('http')) open(q.href, '_blank', 'noopener'); else location.href = q.href; } else q.fn?.(); });

  /* Plano de la sala: dónde estoy y a dónde puedo ir */
  const plano = $('[data-plano]'), aX = z => (15 - z) / 113 * 340 + 6, aY = x => 26 + x * 1.62; let marcaP, conoP, nombreP;
  if (plano && !chico) {
    const muro = m => m.alto ? `<line x1="${aX(m.z)}" x2="${aX(m.z)}" y1="${aY(m.x - m.ancho / 2)}" y2="${aY(m.x + m.ancho / 2)}" class="${m.id === 'proyectos' ? 'rojo' : ''}"/>` : `<line x1="${aX(m.z)}" x2="${aX(m.z)}" y1="${aY(-4.9)}" y2="${aY(4.9)}"/>`;
    plano.innerHTML = `<svg viewBox="0 0 352 52" aria-hidden="true"><path class="nave" d="M${aX(15)} ${aY(-7)}H${aX(-36)}V${aY(-10.2)}H${aX(-52.5)}V${aY(-7)}H${aX(-96)}M${aX(15)} ${aY(7)}H${aX(-36)}V${aY(10.2)}H${aX(-52.5)}V${aY(7)}H${aX(-96)}M${aX(15)} ${aY(-7)}V${aY(7)}"/><rect class="agua" x="${aX(AG.z1)}" y="${aY(AG.x0)}" width="${aX(AG.z0) - aX(AG.z1)}" height="${aY(AG.x1) - aY(AG.x0)}"/>${MUROS.map(muro).join('')}<path class="cono" d="M0 0L17 -7.5V7.5Z"/><circle class="yo" r="3.4"/></svg><p></p>${MUROS.map(m => `<a href="#${m.id}" aria-label="${m.id === 'inicio' ? 'Entrada' : SECCIONES.find(s => s[0] === m.id)[1]}" style="left:${(aX(m.cam[2]) - 8) / 352 * 100}%;width:${(aX(m.z) - aX(m.cam[2]) + 14) / 352 * 100}%"></a>`).join('')}`;
    marcaP = $('.yo', plano); conoP = $('.cono', plano); nombreP = $('p', plano); $$('a', plano).forEach((a, i) => { a.onpointerenter = () => { nombreP.textContent = a.getAttribute('aria-label'); nombreP.dataset.fijo = i; }; a.onpointerleave = () => { delete nombreP.dataset.fijo; ultimo = -1; }; });
  }

  const captura = new URLSearchParams(location.search).has('captura');
  let entrada = quieto() || scrollY > 200 || captura ? 1 : 0, animando = 1, firma = '', vAhora = 0, abre = 0, manual = null, calma = 0, nitida = false, anima = false, turno = 0; const mL = new THREE.Matrix4(), ejeX = V(), ejeY = V(), ejeZ = V(), pL = V(), texel = 34 / sol.shadow.mapSize.x;
  const cuadro = (dt, t) => {
    const l = manual ?? leer(dt), i = l.i, sig = Math.min(MUROS.length - 1, i + 1), m = MUROS[i], s = MUROS[sig], aire = Math.max(1, 1.52 / (W / H)), k = q => 1 - Math.exp(-dt * (quieto() ? 99 : q)); uT.value = quieto() ? 0 : t; vAhora = i === sig ? i : i + l.f;
    /* En pantallas grandes la posición sale directa del recorrido: nada persigue a nada, así que al llegar no queda nada por acomodar */
    const f = i === sig ? 0 : chico ? suave((l.f - .28) / .72) : l.f, uC = i + f, pasillo = Math.sin(f * Math.PI) ** 2;
    const vivo = raiz.classList.contains('listo') || captura; if (vivo && entrada < 1) entrada = Math.min(1, entrada + dt / 3.2); const en = 1 - Math.pow(1 - entrada, 4);
    enCamino(uC, pos); pos.z += (1 - en) * 3.6 * suave(1 - uC);
    /* La mirada parte de donde estaba y se va hacia el muro siguiente en un solo giro, apenas inclinada hacia el paso */
    A.set(m.mira[0] - m.cam[0], m.mira[1] - m.cam[1], m.z - m.cam[2]).normalize(); B.set(s.mira[0], s.mira[1], s.z).sub(pos).normalize(); const giro = suave5(f / .72), guia = Math.sin(clamp(f / .6) * Math.PI) ** 2 * .07;
    if (guia > .001) { camino.getTangentAt(clamp(enMetros(uC)), PA); PA.y = 0; } else PA.copy(A); A.lerp(B, giro).lerp(PA, guia); mira.copy(pos).addScaledVector(A.normalize(), 8);
    if (chico && !manual) { miraS.lerp(mira, k(11)); if (miraS.distanceTo(mira) > 14) miraS.copy(mira); } else miraS.copy(mira);
    foco.v += (foco.a - foco.v) * k(foco.a ? 6 : 3.4); if (foco.v > .001) { pos.lerp(foco.p, foco.v * .42); miraS.lerp(foco.p, foco.v * .7); }
    const lat = l.v ? (enCamino(uC + .01, A).x - enCamino(uC - .01, B).x) * 2.5 * l.v : 0, banda = lat / (1 + Math.abs(lat));
    camera.fov = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(23 + pasillo * 2.4)) * Math.min(1.8, aire))); camera.aspect = W / H;
    camera.position.copy(pos); camera.position.x += puntero.sx * .22; camera.position.y -= puntero.sy * .1; camera.lookAt(miraS); camera.rotateZ(quieto() ? 0 : -puntero.sx * .004 - banda * .02); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    seccion = Math.round(i + f); marcar(seccion ? ids[seccion] : ''); cielo.position.copy(camera.position);

    /* La hora: cae el sol en el último tramo */
    const td = i === 6 ? 1 : i === 5 ? suave((f - .15) / .8) : 0; tarde.value = td; dirSol.value.copy(SOL0).lerp(SOL1, td).normalize(); sol.color.copy(cSol0).lerp(cSol1, td); sol.intensity = lerp(5.6, 7, td); hemi.intensity = lerp(2.35, 1.6, td); hemi.color.set(0xeaf0f4).lerp(COL.set(0xf0c7ae), td); post.medio.tarde.value = td; post.u.colorAire.value.set('#ffe9c9').lerp(COL.set('#ff9d58'), td);
    const patio = suave((-31 - camera.position.z) / 6) * suave((camera.position.z + 55) / 5); post.u.aire.value = chico ? 0 : lerp(.024, .045, td) * (1 - patio); post.u.exposicion.value = lerp(1.06, .74, patio); post.u.resplandor.value = lerp(.17, .07, patio);

    /* Pintura que se seca y títulos que salen del muro */
    let mueve = entrada < 1; anima = false; if (vivo) MUROS.forEach((q, n) => { if (Math.abs(uC - n) > .7 || (n === 0 && entrada < .3)) return; for (const x of secos[n]) if (x.value < 1) anima = true, x.value = Math.min(1, x.value + dt / (quieto() ? .01 : 1.05)); for (const r of relieves[n]) if (r.scale.z < r.userData.fondo - .0005) { r.scale.z += (r.userData.fondo - r.scale.z) * k(4.5); mueve = true; } });
    if (entrada < 1 || animando) { nombre.children.forEach((e, n) => { const a = clamp((entrada * 3.2 - .35 - n * .055) / 1.1), z = 1 - Math.pow(1 - a, 4); e.position.y = e.userData.y - (1 - z) * 1.6; }); animando = entrada < 1; }
    /* Las letras grandes se adelantan al pasar el cursor */
    for (const [n, g] of [[0, nombre], [6, saludo]]) if (seccion === n && !animando && !quieto()) for (const e of g.children) { const u = e.userData; pL.copy(u.c).multiplyScalar(e.scale.x).add(e.position).project(camera); const dx = (pL.x * .5 + .5) * W - puntero.px, dy = (.5 - pL.y * .5) * H - puntero.py, c = puntero.px < 0 ? 0 : Math.exp(-(dx * dx + dy * dy) / (W * W * .0035)); if (Math.abs(c - u.v) > .003) { u.v += (c - u.v) * k(7); e.position.z = u.z + u.v * .3; e.rotation.x = -u.v * .1; mueve = true; } }

    /* Experiencia: cerrados ocupan toda la pared; al abrir uno, los demás le hacen lugar */
    if (filas.length) {
      let y = 0, mx = 0; filas.forEach((q, n) => { const d = (abierto === n ? 1 : 0) - q.ab; q.ab = Math.abs(d) > .001 ? q.ab + d * k(6) : abierto === n ? 1 : 0; const o = (sobre?.fila === n && abierto !== n ? 1 : 0) - q.so; q.so = Math.abs(o) > .002 ? q.so + o * k(9) : q.so + o; }); abre += ((abierto >= 0 ? 1 : 0) - abre) * k(6); mx = abre;
      filas.forEach((q, n) => { q.cab.position.y = -y; q.cab.position.x = q.so * .1; y += lerp(1.28, .74, mx); q.det.position.y = -y - (1 - q.ab) * .12; const u = q.det.userData.uSeca; u.value = secos[2][0].value * suave(q.ab * 1.3 - .3); q.vin.userData.uSeca.value = u.value; q.det.visible = u.value > .01; q.mas.position.set(7.1, q.cab.position.y - .52, .012); q.mas.rotation.z = q.ab * Math.PI; q.mas.scale.setScalar(1 + q.so * .45); q.mas.children[1].scale.y = Math.max(.001, 1 - q.ab); q.mas.visible = secos[2][0].value > .8; y += q.ab * [1.92, .62, .94][n]; });
    }

    if (!(tick++ % 2) && !manual) { const el = puntero.px >= 0 ? document.elementFromPoint(puntero.px, puntero.py) : null; sobre = el && !el.closest('a, button, dialog, summary') ? apuntar(puntero.px, puntero.py) : null; document.body.classList.toggle('sobre', !!(sobre?.fn || sobre?.href)); }
    const rt = sobre?.rotulo?.(); if (rt) cursor.textContent = rt; cur.a += ((rt ? 1 : 0) - cur.a) * k(12); cur.x += (puntero.px - cur.x) * k(14); cur.y += (puntero.py - cur.y) * k(14); cursor.style.opacity = cur.a.toFixed(3); cursor.style.transform = `translate(${cur.x.toFixed(1)}px, ${cur.y.toFixed(1)}px) translate(18px, 18px) scale(${(.8 + cur.a * .2).toFixed(3)})`;
    estelas.forEach((e, n) => { const d = (sobre?.sobre === n ? 1 : 0) - e.v; if (Math.abs(d) > .002) { e.v += d * k(7); e.g.position.z = e.z + e.v * .42; mueve = true; } });

    const cz = camera.position.z, cerca = Math.abs(cz - mz) < 27; maqueta.visible = arbol.visible = cerca; let hojas = cerca; copas.forEach(c => { c.visible = Math.abs(cz - c.position.z) < 19; hojas ||= c.visible; });
    if (cerca) { const ab = maqueta.userData, qv = sobre?.cual === 'chana' || foco.a && foco.p.x < 0 ? 1 : 0; ab.v ??= 0; if (Math.abs(qv - ab.v) > .001) { ab.v += (qv - ab.v) * k(4.5); mueve = true; } ORDEN.forEach((id, n) => { chana.pisos[id].position.y = ab.v * n * 2.3; }); chana.noche(lerp(.35, 1, ab.v), 2.1); if (!quieto()) { maqueta.rotation.y = .3 + puntero.sx * .3 + Math.sin(t * .2) * .1; web.offset.y = (1 - vis) * (1 - (.5 - .5 * Math.cos(t * .16)) * .72); } }
    anima ||= mueve || filas.some(q => q.ab > 0 && q.ab < 1 || q.so > .01 && q.so < .99);
    if (hojas && !quieto() && tick % (cerca ? 4 : 2) === 1) mueve = true;
    /* El sol acompaña de a pasos enteros de la trama de sombra: los bordes no tiemblan */
    const zz = Math.round((cz - 11) / 2) * 2, fi = `${zz}|${td.toFixed(3)}`; if (fi !== firma) { firma = fi; pL.set(0, 1, zz); ejeZ.copy(dirSol.value); mL.lookAt(ejeZ, V(), V(0, 1, 0)).extractBasis(ejeX, ejeY, ejeZ); for (const e of [ejeX, ejeY]) { const q = pL.dot(e); pL.addScaledVector(e, Math.round(q / texel) * texel - q); } sol.target.position.copy(pL); sol.position.copy(dirSol.value).multiplyScalar(48).add(pL); sol.target.updateMatrixWorld(); mueve = true; } if (mueve) renderer.shadowMap.needsUpdate = true;

    if (marcaP) { const x = aX(cz), y = aY(camera.position.x), g = Math.atan2(miraS.x - camera.position.x, cz - miraS.z) * 57.3; marcaP.setAttribute('cx', x.toFixed(1)); marcaP.setAttribute('cy', y.toFixed(1)); conoP.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${g.toFixed(1)})`); if (ultimo !== seccion && nombreP.dataset.fijo == null) { ultimo = seccion; nombreP.textContent = seccion ? SECCIONES[seccion - 1][1] : 'Entrada'; } }
    espejo.visible = !chico; espejo.material.uniforms.uT.value = uT.value; espejo.material.uniforms.ojo.value.copy(camera.position); /* Quieta, la imagen se dibuja a resolución completa; andando o con algo en movimiento, a la que este equipo sostiene a 60 cuadros */
    if (Math.abs(l.vel) > 3 || entrada < 1 || foco.v > .01 || anima || Math.abs(puntero.x - puntero.sx) + Math.abs(puntero.y - puntero.sy) > .012) calma = 0; else calma += dt; const fija = !chico && (manual ? nitida : calma > .04);
    if (!manual && !captura) post.ritmo(dt * 1000, fija); if (fija && !manual && !captura && turno++ % 2) return; dibujos++; post.render(scene, camera, fija, !manual);
  };
  /* Con las puertas cerradas se recorre toda la sala una vez: texturas, sombras y materiales quedan en la placa y no hay tirones después */
  { const gl = renderer.getContext(), px = new Uint8Array(4), espera = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); await renderer.compileAsync(scene, camera); scene.traverse(o => { for (const c of ['map', 'alphaMap']) if (o.material?.[c]) renderer.initTexture(o.material[c]); }); for (let n = 0; n < 7; n++) for (const x of n < 6 ? [0, .5] : [0]) { manual = { i: n, f: x, vel: 0 }; cuadro(.016, 0); espera(); progreso(.9 + n * .015); if (x) await new Promise(r => setTimeout(r)); }
    const T = []; for (const n of [0, 3, 3, 4]) { manual = { i: n, f: 0, vel: 0 }; cuadro(.016, 0); espera(); const t0 = performance.now(); cuadro(.016, 0); espera(); T.push(performance.now() - t0); } nitida = true; cuadro(.016, 0); espera(); const tn = performance.now(); cuadro(.016, 0); espera(); const quietaMs = performance.now() - tn; nitida = false; if (!captura) post.calibrar(Math.max(...T.slice(1)), quietaMs); manual = null; firma = ''; miraS.set(0, 2, 0); }
  if (captura) window.__camara = () => ({ ...viaje?.estado, p: camera.position.toArray(), q: camera.quaternion.toArray(), fov: camera.fov });
  cuadro(.016, 0); progreso(1); bucle(cuadro); setTimeout(listo, 250);
}
crear().catch(fallo);
