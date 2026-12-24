/* Vidrio: la marca SA en cristal. Las letras gigantes viven en la escena, así que el vidrio las refracta de verdad. */
import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { MARCA } from '../comun/contenido.js';
import { $, $$, clamp, lerp, suave, quieto, chico, raiz, puntero, lectura, marcar, bucle, listo, fallo, SECCIONES } from '../comun/nucleo.js';

const A_ = 'M56.3 45L46.75 18H39.72L30.2 45H36L43.24 22.2L50.47 45Z', PALITO = 'M39.3 34.6H47.17L48.56 39H37.9Z';
/* Dónde se para el vidrio en cada sección: x, y en fracción de ventana; escala respecto del alto; giro y, giro x */
const POSES = [[.24, .1, .62, -.38, .1], [.27, -.1, .6, .42, .08], [-.31, -.16, .5, -.62, .12], [.33, .27, .34, .7, .1], [.29, -.16, .6, -.5, .1], [.36, .31, .32, .5, .14], [.25, -.14, .66, -.4, .06]];

async function crear() {
  const canvas = $('.mundo'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); renderer.toneMapping = THREE.NoToneMapping; renderer.transmissionResolutionScale = chico ? .6 : .9;
  const scene = new THREE.Scene(), fondo = new THREE.Color('#dfe5ea'); scene.background = fondo; const CZ = 16, ZT = -4.2, camera = new THREE.PerspectiveCamera(30, 1, .5, 60); camera.position.z = CZ;

  /* Estudio de luces: paneles largos que se leen como brillos en los cantos */
  const est = new THREE.Scene(); est.background = new THREE.Color(.5, .56, .64); const panel = (w, h, x, y, z, i, c = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); est.add(m); };
  panel(3, 14, -9, 2, 4, 9); panel(1.2, 14, 9, 0, 5, 12); panel(12, 2.2, 0, 10, 2, 7); panel(14, 5, 0, -10, 0, .12); panel(7, 7, 4, 3, 12, 1.1); panel(5, 8, -3, 0, -11, 2.4, 0xaecbe8); panel(2, 9, 10, -2, -5, 5, 0xffc48a); panel(3, 12, -11, 0, -4, .08);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(est, .012).texture;

  /* La marca: S y A en planos distintos, trabadas entre sí, y el travesaño cálido adentro */
  const formas = d => new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap(p => SVGLoader.createShapes(p));
  const pieza = (d, prof, x, y, z, bisel = .85) => { let g = new THREE.ExtrudeGeometry(formas(d), { depth: prof, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel * .72, bevelOffset: -bisel * .35, bevelSegments: chico ? 4 : 7, curveSegments: 20 }); g.translate(x - 31.4, y - 31.35, z - prof / 2); g.scale(1 / 34, -1 / 34, 1 / 34); /* el espejo invierte las caras */ const p = g.attributes.position.array, n = g.index ? null : p.length / 9; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const a = i * 9 + 3 + k, b = i * 9 + 6 + k, t = p[a]; p[a] = p[b]; p[b] = t; } return toCreasedNormals(g, .55); };
  const vidrio = new THREE.MeshPhysicalMaterial({ transmission: 1, roughness: 0, thickness: .8, ior: 1.46, dispersion: 5.5, color: 0xffffff, attenuationColor: new THREE.Color('#9cc3dc'), attenuationDistance: 9, specularIntensity: 1, envMapIntensity: 1.5, iridescence: .55, iridescenceIOR: 1.25 });
  const marca = new THREE.Group(), s = new THREE.Mesh(pieza(MARCA, 7.5, 2.5, -3.5, -4.2), vidrio), a = new THREE.Mesh(pieza(A_, 7.5, -3.5, 3.5, 4.4), vidrio), barra = new THREE.Mesh(pieza(PALITO, 6, -3.5, 3.5, 4.4, .35), new THREE.MeshBasicMaterial({ color: '#ff8a33' })); marca.add(s, a, barra); scene.add(marca);

  /* Letras: una textura por título, en el lugar exacto de su equivalente en la página */
  await document.fonts.load('700 200px "Funnel Display"'); let W = 1, H = 1, alto = 1; const titulos = $$('[data-titulo]').map(el => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthWrite: false })); m.renderOrder = -1; scene.add(m); return { el, m, seccion: el.closest('section') }; });
  const secciones = $$('main section'), colores = secciones.map(e => new THREE.Color(e.dataset.fondo)), CLARA = new THREE.Color('#edf2f7'), OSCURA = new THREE.Color('#0f1d33');
  function medir() {
    W = document.documentElement.clientWidth; H = canvas.clientHeight; const pr = Math.min(devicePixelRatio, chico ? 1.4 : 1.5); renderer.setPixelRatio(pr); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); alto = 2 * Math.tan(THREE.MathUtils.degToRad(15)) * (CZ - ZT);
    for (const t of titulos) {
      const caja = t.seccion.clientWidth - parseFloat(getComputedStyle(t.seccion).paddingLeft) * 2; t.el.style.fontSize = '100px'; const w100 = t.el.offsetWidth, enInicio = t.seccion.id === 'inicio';
      const px = enInicio ? Math.min(caja / (titulos[0].el === t.el ? w100 : t.w0) * 100, innerHeight * .47) : Math.min(caja / w100 * 100 * .985, innerHeight * .46); if (titulos[0] === t) titulos[1].w0 = w100; t.el.style.fontSize = `${px}px`;
      const w = t.el.offsetWidth, h = t.el.offsetHeight, ex = px * .22, k = Math.min(2, 4096 / (w + ex * 2)), c = document.createElement('canvas'); c.width = (w + ex * 2) * k; c.height = (h + ex * 2) * k; const x = c.getContext('2d'); x.scale(k, k); x.fillStyle = '#fff'; x.font = `700 ${px}px "Funnel Display"`; x.letterSpacing = `${-px * .03}px`; x.textBaseline = 'alphabetic';
      const mt = x.measureText('H'), base = h / 2 + (mt.fontBoundingBoxAscent - mt.fontBoundingBoxDescent) / 2; x.fillText(t.el.textContent, ex, ex + base); t.m.material.map?.dispose(); const tex = new THREE.CanvasTexture(c); tex.anisotropy = 8; tex.colorSpace = THREE.SRGBColorSpace; t.m.material.map = tex; t.m.material.needsUpdate = true; t.w = w + ex * 2; t.h = h + ex * 2; t.ex = ex; t.m.scale.set(t.w / H * alto, t.h / H * alto, 1);
    }
  }
  medir(); let pend; addEventListener('resize', () => { clearTimeout(pend); pend = setTimeout(medir, 80); });

  const leer = lectura(), ids = secciones.map(e => e.id);
  const cuadro = (dt, t) => {
    const l = leer(dt), i = l.i, j = Math.min(6, i + 1), largo = secciones[i].offsetHeight, f = i === 6 ? 0 : suave(1 - clamp((secciones[j].offsetTop - l.y) / (H * .85))), P = POSES[i], Q = POSES[j], n = k => lerp(P[k], Q[k], f), alta = W / H < .85;
    fondo.copy(colores[i]).lerp(colores[j], suave(clamp((f - .35) / .4))); const osc = (f > .55 ? secciones[j] : secciones[i]).hasAttribute('data-oscuro'); raiz.classList.toggle('oscuro', osc); marcar(ids[f > .6 ? j : i]);
    const hw = Math.tan(THREE.MathUtils.degToRad(15)) * CZ * 2; const esc = n(2) * hw * (alta ? .62 : Math.min(1, W / H / 1.45)); marca.scale.setScalar(esc); const baja = q => q === 0 ? .05 : q === 6 ? -.2 : -POSES[q][1]; marca.position.set(n(0) * hw * W / H * (alta ? .6 : 1), (alta ? lerp(baja(i), baja(j), f) : -n(1)) * hw + (quieto() ? 0 : Math.sin(t * .7) * .06), 0);
    marca.rotation.set(n(4) + puntero.sy * .16 + (quieto() ? 0 : Math.sin(t * .5) * .03), n(3) + Math.sin(f * Math.PI) * (i % 2 ? .9 : -.9) + puntero.sx * .42, 0);
    vidrio.attenuationColor.set(osc ? '#8fb4ff' : i === 6 || (i === 5 && f > .5) ? '#ffd9a8' : '#9cc3dc');
    barra.material.color.set('#ff8a33').lerp(OSCURA, i === 5 ? suave(f) : i === 6 ? 1 : 0);
    for (const q of titulos) { const r = q.el.getBoundingClientRect(), cx = r.left - q.ex + q.w / 2, cy = r.top - q.ex + q.h / 2; q.m.visible = cy + q.h / 2 > -50 && cy - q.h / 2 < H + 50; if (!q.m.visible) continue; q.m.position.set((cx / W - .5) * alto * W / H, (.5 - cy / H) * alto, ZT); const lum = fondo.r * .3 + fondo.g * .59 + fondo.b * .11; q.m.material.color.copy(OSCURA).lerp(CLARA, 1 - suave(clamp((lum - .1) / .25))); }
    renderer.render(scene, camera);
  };
  cuadro(.016, 0); await renderer.compileAsync(scene, camera); bucle(cuadro); requestAnimationFrame(listo);
}
crear().catch(fallo);
