/* La oficina: una maqueta de un solo color. Cada objeto es una sección; la cámara va hasta él. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { crearChana } from '../comun/chana.js';
import { APTITUDES, TRABAJOS } from '../comun/contenido.js';
import { $, $$, clamp, lerp, suave, quieto, chico, puntero, lectura, marcar, bucle, listo, fallo, abrirDemo, SECCIONES } from '../comun/nucleo.js';

/* Cámara: a dónde mira, desde qué ángulo, a qué distancia. Isométrica en la portada, cercana en cada objeto */
const VISTAS = [
  { m: [0, 1.25, 0], az: 45, el: 27, d: 28.5 }, { m: [-.3, 1.3, -.7], az: 36, el: 17, d: 13 }, { m: [1.7, 2.75, -3], az: 16, el: 8, d: 11 },
  { m: [-.55, 1.75, -1.6], az: 24, el: 17, d: 9.6 }, { m: [-4, 2.6, -1.3], az: 62, el: 7, d: 10.5 }, { m: [2.65, 1.12, -2.4], az: 30, el: 20, d: 10.5 }, { m: [.95, 1.4, -1.3], az: 22, el: 40, d: 5.6 }
];
async function crear() {
  const canvas = $('.mundo'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#2f6b53'); const camera = new THREE.PerspectiveCamera(19, 1, 1, 80);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .34;
  /* Un solo tinte, en pocos tonos: la forma la dibuja la luz */
  const tono = (c, r = .72) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), V = { muro: tono('#327a5e', .9), piso: tono('#286650', .85), mueble: tono('#3f9072'), claro: tono('#5fb08e'), hondo: tono('#1d4f3c'), hoja: tono('#357f62', .8), metal: tono('#2a6750', .4) };
  const mundo = new THREE.Group(); scene.add(mundo); const zonas = {};
  const poner = (g, m, x, y, z, padre = mundo) => { const e = new THREE.Mesh(g, m); e.position.set(x, y, z); e.castShadow = e.receiveShadow = true; padre.add(e); return e; };
  const caja = (w, h, d, x, y, z, m = V.mueble, padre, r = .03) => poner(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m, x, y, z, padre), tubo = (r, h, x, y, z, m = V.metal, padre, r2 = r) => poner(new THREE.CylinderGeometry(r2, r, h, 28), m, x, y, z, padre);
  const zona = (id, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.userData.id = id; mundo.add(g); (zonas[id] ||= []).push(g); return g; };
  const textura = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  await document.fonts.load('700 80px Gabarito');

  /* Habitación: piso y dos muros, con una ventana por donde entra el sol */
  caja(8.6, .3, 7.6, 0, -.15, 0, V.piso, mundo, .06); for (let i = 1; i < 9; i++) caja(.012, .006, 7.5, -4.3 + i * .955, .002, 0, V.hondo);
  caja(8.6, 4.7, .24, 0, 2.2, -3.72, V.muro, mundo, .05);
  const F = new THREE.Shape([[-3.8, -.15], [3.8, -.15], [3.8, 4.55], [-3.8, 4.55]].map(p => new THREE.Vector2(...p))); F.holes.push(new THREE.Path([[.7, 1.35], [2.7, 1.35], [2.7, 3.75], [.7, 3.75]].map(p => new THREE.Vector2(...p)))); const izq = poner(new THREE.ExtrudeGeometry(F, { depth: .24, bevelEnabled: false }), V.muro, -4.42, 0, 0); izq.rotation.y = -Math.PI / 2; izq.position.x = -4.18;
  /* marco de la ventana, sobre el muro izquierdo */ for (const [w, h, y, z] of [[.1, 2.5, 2.55, .95], [.1, 2.5, 2.55, 2.95], [.07, 2.4, 2.55, 1.95]]) caja(.14, h, w, -4.2, y, z, V.claro).visible = false;
  caja(8.4, .16, .05, 0, .08, -3.58, V.claro); caja(.05, .16, 7.4, -4.16, .08, 0, V.claro);
  caja(4.6, .03, 3, -.3, .015, .2, V.hondo, mundo, .015); caja(4.3, .034, 2.7, -.3, .016, .2, V.mueble, mundo, .015);

  /* Escritorio */
  caja(3.7, .09, 1.45, -.35, 1.28, -1.55, V.claro, mundo, .04); for (const [x, z] of [[-2, -2.1], [1.3, -2.1], [-2, -1], [1.3, -1]]) tubo(.035, 1.24, x, .62, z, V.metal, mundo, .05);
  /* Perfil: su silla y su cuaderno */
  const silla = zona('perfil', -.35, 0, .05); caja(.92, .13, .86, 0, .74, 0, V.claro, silla, .06); const resp = caja(.9, 1, .11, 0, 1.36, .43, V.claro, silla, .055); resp.rotation.x = .12; tubo(.045, .5, 0, .46, 0, V.metal, silla); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, p = caja(.5, .06, .08, Math.cos(a) * .25, .16, Math.sin(a) * .25, V.metal, silla); p.rotation.y = -a; poner(new THREE.SphereGeometry(.055, 16, 12), V.hondo, Math.cos(a) * .47, .06, Math.sin(a) * .47, silla); } silla.rotation.y = .5;

  /* Proyectos: monitor con el sitio y maqueta de Chaná, a todo color */
  const mon = zona('sitio', .2, 1.325, -1.85), web = await new THREE.TextureLoader().loadAsync('../../assets/img/proyectos/sitio-escritorio.webp'); web.colorSpace = THREE.SRGBColorSpace; web.anisotropy = 8; const vis = (.88 / 1.56) * (1360 / 4023); web.repeat.set(1, vis);
  caja(1.64, .97, .06, 0, .82, 0, V.hondo, mon, .03); const pant = poner(new THREE.PlaneGeometry(1.56, .88), new THREE.MeshBasicMaterial({ map: web, toneMapped: false }), 0, .82, .032, mon); pant.castShadow = false; caja(.12, .42, .06, 0, .3, -.05, V.metal, mon); caja(.55, .03, .34, 0, .015, 0, V.metal, mon, .015); mon.rotation.y = -.1;
  const maq = zona('chana', -1.35, 1.325, -1.55); caja(1.22, .06, .86, 0, .03, 0, V.hondo, maq, .02);
  const chana = await crearChana({ avance: v => { $('.carga p').textContent = `Ordenando el escritorio, ${Math.round(v * 100)} %`; } }); chana.grupo.scale.setScalar(.0355); chana.grupo.position.y = .06; chana.noche(.7, 2); maq.add(chana.grupo); maq.rotation.y = .16;
  /* teclado, mouse, lámpara */
  caja(.82, .035, .28, .15, 1.345, -1.2, V.hondo, mundo, .015); for (let f = 0; f < 4; f++) for (let c = 0; c < 12; c++) caja(.05, .02, .045, -.2 + c * .064, 1.37, -1.29 + f * .06, V.claro, mundo, .008).castShadow = false; caja(.1, .045, .16, .76, 1.345, -1.2, V.hondo, mundo, .02);
  const lamp = new THREE.Group(); lamp.position.set(-2.02, 1.325, -2.05); mundo.add(lamp); tubo(.15, .04, 0, .02, 0, V.metal, lamp); const br1 = tubo(.018, .8, .1, .4, 0, V.metal, lamp); br1.rotation.z = -.26; const br2 = tubo(.018, .66, .44, .94, .06, V.metal, lamp); br2.rotation.z = -1.15; const cab = poner(new THREE.CylinderGeometry(.07, .19, .22, 32, 1, true), new THREE.MeshStandardMaterial({ color: '#6dbb9a', roughness: .5, side: THREE.DoubleSide }), .76, 1.02, .08, lamp); cab.rotation.z = .3; const foco = poner(new THREE.SphereGeometry(.07, 20, 14), new THREE.MeshBasicMaterial({ color: '#fff0c2', toneMapped: false }), .74, .95, .08, lamp); foco.castShadow = false;
  const luzL = new THREE.PointLight('#ffcf80', 5, 4.5, 1.8); luzL.position.set(-1.3, 2.15, -1.9); mundo.add(luzL);

  /* Contacto: el teléfono y una taza */
  const tel = zona('contacto', 1.05, 1.325, -1.15); const cuerpoT = caja(.2, .022, .4, 0, .014, 0, V.hondo, tel, .01); cuerpoT.castShadow = true; const pt = poner(new THREE.PlaneGeometry(.18, .37), new THREE.MeshBasicMaterial({ toneMapped: false, map: textura(360, 740, (x, w, h) => { x.fillStyle = '#ffd66b'; x.fillRect(0, 0, w, h); x.fillStyle = '#17382b'; x.font = '700 82px Gabarito'; x.fillText('Hola,', 36, 330); x.font = '600 44px Gabarito'; x.fillText('¿hablamos?', 36, 390); x.beginPath(); x.arc(w / 2, 620, 46, 0, 7); x.fill(); }) }), 0, .027, 0, tel); pt.rotation.x = -Math.PI / 2; pt.castShadow = false; tel.rotation.y = .3; const taza = tubo(.075, .17, 1.32, 1.41, -1.75, V.claro, mundo, .085); const asa = poner(new THREE.TorusGeometry(.05, .014, 12, 24), V.claro, 1.42, 1.41, -1.75);

  /* Experiencia: un estante con una carpeta por trabajo */
  const est = zona('experiencia', 1.75, 2.35, -3.4); caja(2.9, .08, .5, 0, 0, 0, V.claro, est); caja(2.9, .08, .5, 0, 1.05, 0, V.claro, est); const lomo = (t, a, w) => new THREE.MeshStandardMaterial({ roughness: .7, map: textura(256, 720, (x, W, H) => { x.fillStyle = a; x.fillRect(0, 0, W, H); x.fillStyle = '#eef6ea'; x.fillRect(36, 70, W - 72, 360); x.fillStyle = '#17382b'; x.save(); x.translate(W / 2, 250); x.rotate(-Math.PI / 2); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 92px Gabarito'; x.fillText(t, 0, 4); x.restore(); x.beginPath(); x.arc(W / 2, 570, 40, 0, 7); x.fillStyle = '#17382b'; x.fill(); }) });
  const carpetas = [['2018', '#357f62'], ['2022', '#4a9d7d'], ['2023', '#ffd66b']].map(([t, a], i) => { const g = new THREE.Group(); g.position.set(-1.05 + i * .42, .5, .02); est.add(g); caja(.36, .9, .42, 0, 0, 0, tono(a), g, .015); const p = poner(new THREE.PlaneGeometry(.32, .86), lomo(t, a), 0, 0, .212, g); p.castShadow = false; return g; });
  for (const [x, h, w, r] of [[.42, .72, .1, 0], [.53, .8, .09, 0], [.64, .66, .12, 0], [.77, .76, .08, -.12]]) { const l = caja(w, h, .34, x, .04 + h / 2, 0, x === .53 ? V.hondo : V.mueble, est, .01); l.rotation.z = r; }
  tubo(.11, .2, 1.14, .14, 0, V.claro, est, .13); for (let i = 0; i < 9; i++) { const a = i * 2.4, h = poner(new THREE.SphereGeometry(.1, 14, 10), V.hoja, 1.14 + Math.cos(a) * .08, .34 + (i % 3) * .06, Math.sin(a) * .08, est); h.scale.set(.45, 1.5, .2); h.rotation.set(Math.sin(a) * .5, a, Math.cos(a) * .5); }
  for (const [x, w] of [[-.9, .7], [.2, .5]]) caja(w, .28, .36, x, 1.23, 0, V.mueble, est);

  /* Educación: los títulos, sobre el muro de la ventana */
  const edu = zona('educacion', -4.12, 2.45, -1.35); edu.rotation.y = Math.PI / 2; const titulo = (a, b, w, h, x, y, dest) => { caja(w + .1, h + .1, .05, x, y, 0, V.claro, edu, .015); const p = poner(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ roughness: .8, map: textura(w * 700, h * 700, (c, W, H) => { c.fillStyle = dest ? '#ffd66b' : '#e9f3e4'; c.fillRect(0, 0, W, H); c.strokeStyle = '#17382b'; c.lineWidth = 5; c.strokeRect(34, 34, W - 68, H - 68); c.fillStyle = '#17382b'; c.textAlign = 'center'; const t = a.split('|'); c.font = `700 ${W * .088}px Gabarito`; t.forEach((l, i) => c.fillText(l, W / 2, H * .4 + i * W * .092)); c.font = `500 ${W * .052}px Gabarito`; c.fillText(b, W / 2, H * .82); }) }), x, y, .028, edu); p.castShadow = false; };
  titulo('Licenciatura en|Dirección de Empresas', '2016 a 2020', 1.5, 1.08, -.72, .3, true); titulo('Tecnicatura en|Desarrollo de Software', '2025 a 2026', 1.12, .8, .84, .46); titulo('Bachillerato', '2014', .72, .5, .64, -.36);

  /* Aptitudes: un archivador, un cajón por área */
  const arch = zona('aptitudes', 2.75, 0, -2.75); arch.scale.setScalar(1.12); const an = 1.15, hc = .33; caja(an, 1.86, .06, 0, .97, -.44, V.mueble, arch); for (const s of [-1, 1]) caja(.05, 1.86, .92, s * (an / 2 - .01), .97, 0, V.mueble, arch); caja(an + .03, .06, .95, 0, 1.91, 0, V.claro, arch); caja(an, .08, .9, 0, .06, 0, V.hondo, arch);
  const cajones = APTITUDES.map((a, i) => { const g = new THREE.Group(); g.position.set(0, 1.71 - i * (hc + .02), 0); arch.add(g); caja(an - .1, hc - .02, .05, 0, 0, .45, V.claro, g, .02); caja(an - .16, .02, .8, 0, -hc / 2 + .03, .04, V.hondo, g, .005); for (const s of [-1, 1]) caja(.02, hc - .1, .8, s * (an / 2 - .1), -.02, .04, V.mueble, g, .005); for (let k = 0; k < 6; k++) caja(an - .28, hc - .1, .015, 0, .005, -.26 + k * .11, k % 2 ? V.claro : V.mueble, g, .005); caja(.24, .03, .05, 0, -.075, .5, V.hondo, g, .012); const p = poner(new THREE.PlaneGeometry(.62, .125), new THREE.MeshBasicMaterial({ toneMapped: false, map: textura(620, 125, (x, W, H) => { x.fillStyle = '#eef6ea'; x.fillRect(0, 0, W, H); x.fillStyle = '#17382b'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 78px Gabarito'; x.fillText(a.area, W / 2, H / 2 + 4); }) }), 0, .05, .477, g); p.castShadow = false; g.userData.cajon = i; return g; });

  /* Planta grande junto a la ventana */
  const pl = new THREE.Group(); pl.position.set(-3.4, 0, 2.6); mundo.add(pl); tubo(.27, .56, 0, .28, 0, V.claro, pl, .35); for (let i = 0; i < 15; i++) { const a = i * 2.4, al = .8 + i * .1, inc = .95 - i * .045, p = new THREE.Group(); p.position.y = .5; p.rotation.set(0, a, 0); pl.add(p); const q = new THREE.Group(); q.rotation.z = -inc; p.add(q); tubo(.012, al, 0, al / 2, 0, V.hoja, q); const h = poner(new THREE.SphereGeometry(.26, 18, 12), i % 3 ? V.hoja : V.mueble, 0, al + .16, 0, q); h.scale.set(.62, 1.15, .1); h.rotation.y = 1.57; }

  const sol = new THREE.DirectionalLight('#fff0c8', 3.1); sol.position.set(8, 13, 9.5); sol.castShadow = true; sol.shadow.mapSize.setScalar(chico ? 2048 : 4096); sol.shadow.bias = -.0004; sol.shadow.normalBias = .018; sol.shadow.radius = 5; Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 7, bottom: -6, near: 4, far: 32 }); scene.add(sol, new THREE.HemisphereLight('#dff5e6', '#1f5a42', .5));

  /* Cajones en el panel y en el mueble: son el mismo */
  const cont = $('[data-cajones]'); let abierto = 0; cont.innerHTML = APTITUDES.map((a, i) => `<button class="cajon" type="button" data-n="${i}" aria-expanded="false">${a.area}</button><ul class="dentro">${a.items.map(t => `<li>${t}</li>`).join('')}</ul>`).join('');
  const abrirCajon = i => { abierto = i; $$('.cajon').forEach((b, k) => { b.setAttribute('aria-expanded', String(k === i)); const u = b.nextElementSibling; u.style.height = k === i ? `${u.scrollHeight}px` : 0; }); }; $$('.cajon').forEach((b, i) => { b.onclick = () => abrirCajon(i); }); abrirCajon(0);
  let carpeta = 2; $$('.trabajo').forEach((d, i) => d.addEventListener('toggle', () => { if (d.open) carpeta = 2 - i; }));

  /* Rótulos de la portada y objetos que se tocan */
  const ROT = [['experiencia', 'Experiencia', [1.2, 3.55, -3.2]], ['proyectos', 'Proyectos', [-.55, 2.75, -1.7]], ['educacion', 'Educación', [-4.1, 3.55, -1.5]], ['aptitudes', 'Aptitudes', [3.05, 2.5, -2.4]], ['contacto', 'Contacto', [1.25, 1.62, -.75]], ['perfil', 'Perfil', [-.3, 1.95, .35]]].map(([id, t, p]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'rotulo'; b.textContent = t; b.onclick = () => ir(id); $('[data-rotulos]').append(b); return { id, b, p: new THREE.Vector3(...p) }; });
  const ir = id => { const s = document.getElementById(id); scrollTo({ top: s.offsetTop + 2 }); };
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), objetos = Object.values(zonas).flat(); const tocado = (x, y) => { ndc.set(x / innerWidth * 2 - 1, 1 - y / canvas.clientHeight * 2); ray.setFromCamera(ndc, camera); const r = ray.intersectObjects(objetos, true)[0]; if (!r) return null; let o = r.object, caj; while (o && !o.userData.id) { caj ??= o.userData.cajon; o = o.parent; } return o && { id: o.userData.id, cajon: caj }; };
  let seccion = 'inicio'; addEventListener('click', e => { if (e.target.closest('a, button, dialog, summary, p, h1, h2, h3, li')) return; const q = tocado(e.clientX, e.clientY); if (!q) return; if (q.id === 'chana' || q.id === 'sitio') { if (seccion === 'proyectos') abrirDemo(q.id); else ir('proyectos'); } else if (q.id === 'aptitudes' && seccion === 'aptitudes' && q.cajon != null) abrirCajon(q.cajon); else ir(q.id); });

  const leer = lectura(), ids = ['inicio', ...SECCIONES.map(s => s[0])]; let W = 1, H = 1, sobre = null, tick = 0; const v = new THREE.Vector3(), mA = new THREE.Vector3(), mB = new THREE.Vector3();
  const medir = () => { W = document.documentElement.clientWidth; H = canvas.clientHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, chico ? 1.4 : 1.5)); renderer.setSize(W, H, false); }; medir(); addEventListener('resize', medir);
  const cuadro = (dt, t) => {
    const l = leer(dt), i = l.i, j = Math.min(6, i + 1), f = i === 6 ? 0 : suave((l.f - .38) / .62), A = VISTAS[i], B = VISTAS[j], n = k => lerp(A[k], B[k], f), alta = W / H < .85, k = q => 1 - Math.exp(-dt * (quieto() ? 99 : q)); seccion = ids[f > .6 ? j : i]; marcar(seccion === 'inicio' ? '' : seccion);
    const az = THREE.MathUtils.degToRad(n('az') + puntero.sx * 5), el = THREE.MathUtils.degToRad(n('el') - puntero.sy * 3), lejos = i === 6 ? 0 : Math.sin(f * Math.PI) * (i === 0 ? 0 : 2.6), d = (n('d') + lejos) * (alta ? 1.55 : Math.max(1, 1.6 / (W / H)));
    mA.set(...A.m); mB.set(...B.m); mA.lerp(mB, f); camera.position.setFromSphericalCoords(d, Math.PI / 2 - el, az).add(mA); camera.aspect = W / H; camera.lookAt(mA); camera.setViewOffset(W, H, alta ? 0 : -W * lerp(i ? .19 : .17, .19, f), alta ? H * .2 : -H * .015, W, H); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    if (!quieto()) web.offset.y = (1 - vis) * (1 - (.5 - .5 * Math.cos(t * .16)) * .72);
    const enExp = seccion === 'experiencia', enApt = seccion === 'aptitudes', q = (tick++ % 3 || puntero.px < 0) ? sobre : tocado(puntero.px, puntero.py); if (q?.id !== sobre?.id) document.body.classList.toggle('apuntando', !!q); sobre = q;
    carpetas.forEach((c, m) => { c.position.z += ((enExp && m === carpeta ? .24 : .02) - c.position.z) * k(6); }); cajones.forEach((c, m) => { const to = enApt && m === abierto ? .56 : q?.cajon === m ? .1 : 0; c.position.z += (to - c.position.z) * k(6); });
    for (const [id, gs] of Object.entries(zonas)) for (const g of gs) { const on = q?.id === id && (i === 0 && f < .3); g.userData.y ??= g.position.y; g.position.y += (g.userData.y + (on ? .09 : 0) - g.position.y) * k(9); }
    const ve = i === 0 ? 1 - suave(f * 4) : 0; for (const r of ROT) { r.b.style.visibility = ve > .02 && !alta ? 'visible' : 'hidden'; if (ve <= .02) continue; v.copy(r.p).project(camera); r.b.style.opacity = ve; r.b.style.transform = `translate(${((v.x * .5 + .5) * W).toFixed(1)}px, ${((.5 - v.y * .5) * H).toFixed(1)}px) translate(-50%, -50%)`; const z = q && (q.id === r.id || (r.id === 'proyectos' && (q.id === 'chana' || q.id === 'sitio'))); r.b.classList.toggle('sobre', !!z); }
    renderer.render(scene, camera);
  };
  cuadro(.016, 0); await renderer.compileAsync(scene, camera); bucle(cuadro); requestAnimationFrame(listo);
}
crear().catch(fallo);
