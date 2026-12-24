/* La sala: una nave de hormigón que se camina con el scroll. Los textos son HTML montado en los muros. */
import * as THREE from 'three';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { crearChana } from '../comun/chana.js';
import { $, $$, clamp, lerp, suave, quieto, chico, puntero, lectura, marcar, bucle, listo, fallo, abrirDemo, SECCIONES } from '../comun/nucleo.js';

/* Hormigón a la vista: encofrado de 1,8 × 0,9 m, con juntas y perforaciones */
function hormigon(semilla = 1, perforado = true) {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); let s = semilla * 9301; const az = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  x.fillStyle = '#bdb8b0'; x.fillRect(0, 0, S, S);
  for (const [n, r0, r1, a] of [[70, 160, 420, .03], [420, 10, 46, .016], [3200, 1, 4, .05]]) for (let i = 0; i < n; i++) { const px = az() * S, py = az() * S, r = lerp(r0, r1, az()), g = x.createRadialGradient(px, py, 0, px, py, r), k = az() > .5 ? '255,252,246' : '58,50,44'; g.addColorStop(0, `rgba(${k},${a})`); g.addColorStop(1, `rgba(${k},0)`); x.fillStyle = g; for (const ox of [0, S, -S]) for (const oy of [0, S, -S]) if (px + ox + r > 0 && px + ox - r < S && py + oy + r > 0 && py + oy - r < S) { x.setTransform(1, 0, 0, 1, ox, oy); x.fillRect(px - r, py - r, r * 2, r * 2); } }
  x.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < 26; i++) { const px = az() * S, h = lerp(120, 460, az()); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(60,50,42,.07)'); g.addColorStop(1, 'rgba(60,50,42,0)'); x.fillStyle = g; x.fillRect(px, 0, lerp(3, 26, az()), h); }
  const junta = (a, b, w, h) => { x.fillStyle = 'rgba(48,41,35,.5)'; x.fillRect(a, b, w, h); x.fillStyle = 'rgba(255,250,242,.22)'; x.fillRect(a + (w < h ? w : 0), b + (h < w ? h : 0), w, h); };
  junta(0, 0, S, 2); junta(0, S / 2, S, 2); junta(0, 0, 2, S);
  if (perforado) for (const py of [.25, .75]) for (const px of [.14, .86]) { const g = x.createRadialGradient(px * S, py * S + 2, 1, px * S, py * S, 11); g.addColorStop(0, 'rgba(38,32,27,.85)'); g.addColorStop(.7, 'rgba(58,50,43,.7)'); g.addColorStop(.86, 'rgba(255,250,242,.25)'); g.addColorStop(1, 'rgba(255,250,242,0)'); x.fillStyle = g; x.beginPath(); x.arc(px * S, py * S, 11, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* Planta de la nave. Se avanza hacia -z; los muros alternan el paso a un lado y al otro. m: metros por muro de texto */
const MUROS = [
  { id: 'inicio', x: 0, z: 0, ancho: 9, alto: 6.4, tx: 0, ty: 1.95, m: 6.4, cam: [0, 1.62, 9.4] },
  { id: 'perfil', x: -1.9, z: -15, ancho: 8.6, alto: 5.2, tx: -1.35, ty: 2.55, m: 6.9, cam: [-.9, 1.7, -7.2], paso: 4.4 },
  { id: 'experiencia', x: 1.9, z: -31, ancho: 8.6, alto: 5.2, tx: 1.75, ty: 2.55, m: 6.3, cam: [1.1, 1.75, -23.6], paso: -4.4 },
  { id: 'proyectos', x: -1.2, z: -49, ancho: 10, alto: 6.4, tx: -1.2, ty: 2.3, m: 6.6, cam: [-1.1, 1.75, -39.2], paso: 5.2, rojo: true },
  { id: 'educacion', x: 1.9, z: -65, ancho: 8.6, alto: 5.2, tx: 1.7, ty: 2.55, m: 6.8, cam: [1, 1.7, -57.4], paso: -4.4 },
  { id: 'aptitudes', x: -1.9, z: -81, ancho: 8.6, alto: 5.2, tx: -1.6, ty: 2.5, m: 6.8, cam: [-.9, 1.7, -73.2], paso: 4.4 },
  { id: 'contacto', tx: 0, ty: 3, z: -99, m: 8.6, cam: [0, 1.7, -87.4] }
];

async function crear() {
  const canvas = $('.mundo'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const css = new CSS3DRenderer({ element: $('[data-muros]') }), scene = new THREE.Scene(), escenaCss = new THREE.Scene(), camera = new THREE.PerspectiveCamera(48, 1, .1, 400);
  const cielo = new THREE.Color('#a9c8dd'); scene.fog = new THREE.Fog('#d9dcd9', 40, 230);
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(350, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position.z = gl_Position.w * .99999; }',
    fragmentShader: `varying vec3 d; float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
      void main(){ vec3 r = normalize(d); float y = max(r.y, 0.); vec3 c = mix(vec3(.80, .74, .62), vec3(.36, .58, .74), smoothstep(0., .34, y)); c = mix(c, vec3(.13, .33, .58), smoothstep(.3, .95, y)); float k = fb(r.xz / (y + .16) * vec2(.8, 1.7)); c = mix(c, vec3(.95, .92, .86), smoothstep(.5, .85, k) * .7 * smoothstep(.01, .12, y)); gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
      }` })));
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .34;
  const tx = hormigon(3), liso = hormigon(5, false), M = 2.4;
  const mat = (color = 0xffffff, extra) => new THREE.MeshStandardMaterial({ map: tx, bumpMap: tx, bumpScale: .6, color, roughness: .88, ...extra });
  const gris = mat(), deTexto = mat(0xffffff, { map: liso, bumpMap: liso }), oxido = mat(0xb23a1d, { map: liso, bumpMap: liso }), techoM = mat(0xe0dbd4);
  /* Caja con el encofrado a escala real en cada cara */
  const caja = (w, h, d, x, y, z, m = gris) => {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, nn = g.attributes.normal, p = g.attributes.position;
    for (let i = 0; i < uv.count; i++) { const X = p.getX(i) + x, Y = p.getY(i) + y, Z = p.getZ(i) + z, ax = Math.abs(nn.getX(i)), ay = Math.abs(nn.getY(i)); uv.setXY(i, (ax > .5 ? Z : X) / M, (ay > .5 ? Z : Y) / M); }
    const e = new THREE.Mesh(g, m); e.position.set(x, y, z); e.castShadow = e.receiveShadow = true; scene.add(e); return e;
  };
  /* Nave: 14 m de ancho, 6,4 de alto, con lucernarios sobre cada muro y un patio abierto antes de los proyectos */
  const L = 7, ALTO = 6.4, FIN = -97;
  for (const [z0, z1] of [[13, -36], [-52.5, FIN]]) { const l = z0 - z1, c = (z0 + z1) / 2; caja(.4, ALTO, l, -L - .2, ALTO / 2, c); caja(.4, ALTO, l, L + .2, ALTO / 2, c); }
  /* patio: muros bajos, cielo arriba */ caja(.4, 3.4, 16.5, -L - 3.2, 1.7, -44.25); caja(.4, 3.4, 16.5, L + 3.2, 1.7, -44.25); for (const z of [-36, -52.5]) for (const s of [-1, 1]) caja(3.2, ALTO, .4, s * (L + 1.6), ALTO / 2, z);
  caja(14.8, ALTO, .4, 0, ALTO / 2, 13.2);
  let z0 = 13.4; for (const [a, b] of [[3.4, 1.2], [-11.6, -13.8], [-27.6, -29.8], [-36.2, -52.3], [-61.6, -63.8], [-77.6, -79.8]]) { caja(14.8, .45, z0 - a, 0, ALTO + .225, (z0 + a) / 2, techoM); z0 = b; } caja(14.8, .45, z0 - FIN, 0, ALTO + .225, (z0 + FIN) / 2, techoM);
  for (const m of MUROS) if (m.ancho) caja(m.ancho, m.alto, .5, m.x, m.alto / 2, m.z - .25, m.rojo ? oxido : deTexto);
  /* un banco largo y el pórtico de salida */
  caja(4.6, .1, .7, 3.6, .45, -19.5); for (const x of [2, 5.2]) caja(.16, .42, .6, x, .21, -19.5); caja(4.6, .1, .7, -3.4, .45, -69); for (const x of [-5, -1.8]) caja(.16, .42, .6, x, .21, -69);

  /* Piso pulido: un reflejo real, tapado en parte por el hormigón */
  const espejo = new Reflector(new THREE.PlaneGeometry(21, 112), { textureWidth: chico ? 512 : 1024, textureHeight: chico ? 512 : 1024, clipBias: .003, multisample: 0 }); espejo.rotation.x = -Math.PI / 2; espejo.position.set(0, -.012, -42); scene.add(espejo);
  const pisoT = liso.clone(); pisoT.repeat.set(21 / 3.6, 112 / 3.6); const piso = new THREE.Mesh(new THREE.PlaneGeometry(21, 112), new THREE.MeshStandardMaterial({ map: pisoT, color: 0xb9b3aa, roughness: .55, transparent: true, opacity: .84, envMapIntensity: .5 })); piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, -42); piso.receiveShadow = true; scene.add(piso);
  /* Al final, el río */
  const rio = new THREE.Mesh(new THREE.PlaneGeometry(800, 400), new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, ojo: { value: camera.position } }, vertexShader: 'varying vec3 w; void main(){ w = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }',
    fragmentShader: `varying vec3 w; uniform float t; uniform vec3 ojo; float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){ float d = distance(w, ojo); float o = n(w.xz * vec2(.5, 2.2) + vec2(t * .3, t * .7)) * .6 + n(w.xz * vec2(1.4, 5.) - vec2(t * .5, 0.)) * .4; vec3 c = mix(vec3(.40, .42, .38), vec3(.70, .75, .75), smoothstep(8., 120., d)); c += smoothstep(.62, .8, o) * .22 / (1. + d * .012); c = mix(c, vec3(.70, .79, .83), smoothstep(90., 300., d)); gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
      }` })); rio.rotation.x = -Math.PI / 2; rio.position.set(0, -.5, FIN - 199); scene.add(rio);
  caja(21, .6, 6, 0, -.31, FIN - 1);

  /* Sol: entra por los lucernarios y corta los muros en diagonal */
  const sol = new THREE.DirectionalLight(0xffe9cc, 5.4); sol.castShadow = true; sol.shadow.mapSize.setScalar(chico ? 2048 : 4096); sol.shadow.bias = -.0003; sol.shadow.normalBias = .02; sol.shadow.radius = 2; Object.assign(sol.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 5, far: 80 });
  const haciaSol = new THREE.Vector3(-.42, .8, .34).normalize(); scene.add(sol, sol.target, new THREE.HemisphereLight(0xdfeaf2, 0xd2c8ba, 1.6));

  /* Proyectos: la maqueta sobre su base y una pantalla con el sitio recorriéndose */
  const mM = MUROS[3]; const base = caja(3, 1.05, 1.75, -2.95, .525, mM.z + 2.1); base.userData.ir = 'chana';
  const chana = await crearChana({ avance: v => { $('.carga p').textContent = `Abriendo la sala, ${Math.round(v * 100)} %`; } }); const maqueta = new THREE.Group(); maqueta.add(chana.grupo); chana.grupo.scale.setScalar(.083); chana.noche(.55, 2.2); maqueta.position.set(-2.95, 1.06, mM.z + 2.1); maqueta.rotation.y = .28; scene.add(maqueta);
  const web = await new THREE.TextureLoader().loadAsync('../../assets/img/proyectos/sitio-escritorio.webp'); web.colorSpace = THREE.SRGBColorSpace; web.anisotropy = 8; const pw = 3.3, ph = 1.98, vis = (ph / pw) * (1360 / 4023); web.repeat.set(1, vis);
  const marco = new THREE.Mesh(new THREE.BoxGeometry(pw + .09, ph + .09, .07), new THREE.MeshStandardMaterial({ color: 0x17130f, roughness: .4 })); marco.position.set(1.05, 2.42, mM.z + .05); marco.castShadow = true;
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: web, toneMapped: false })); pantalla.position.set(1.05, 2.42, mM.z + .09); scene.add(marco, pantalla); marco.userData.ir = pantalla.userData.ir = 'sitio';
  const toque = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.5, 1.8), new THREE.MeshBasicMaterial({ visible: false })); toque.position.set(-2.95, 1.8, mM.z + 2.1); toque.userData.ir = 'chana'; scene.add(toque); const tocables = [toque, base, pantalla, marco];

  /* Los textos, montados sobre los muros */
  /* En el celular quedarían ilegibles: van en paneles, sobre la caminata */
  if (chico) { document.documentElement.classList.add('plano'); $('#proyectos .cartelas').prepend(...$('.placa').children); }
  const els = $$('.muro'); if (!chico) MUROS.forEach((m, i) => { const el = els[i]; el.classList.toggle('en-rojo', !!m.rojo); el.classList.toggle('final', m.id === 'contacto'); const o = new CSS3DObject(el); o.scale.setScalar(m.m / 1000); o.position.set(m.tx, m.ty, m.z + .02); escenaCss.add(o); m.o = o; m.el = el; });
  if (!chico) { const placa = new CSS3DObject($('.placa')); placa.scale.setScalar(.0064); placa.position.set(-2.95, .56, mM.z + 2.99); escenaCss.add(placa); mM.o2 = placa; }
  $$('[data-ir]').forEach(b => { b.onclick = () => abrirDemo(b.dataset.ir); });

  /* Recorrido: se camina hasta cada muro y después se lo rodea por el lado libre */
  const leer = lectura(), ids = MUROS.map(m => m.id), pos = new THREE.Vector3(), mira = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), PA = new THREE.Vector3();
  const curvas = MUROS.slice(0, -1).map((m, i) => { const s = MUROS[i + 1], lado = m.paso ?? 5.7; return new THREE.CatmullRomCurve3([new THREE.Vector3(...m.cam), new THREE.Vector3(lerp(m.cam[0], lado, .72), 1.65, m.z + 3.6), new THREE.Vector3(lado, 1.62, m.z - .3), new THREE.Vector3(lerp(lado, s.cam[0], .35), 1.65, m.z - 3.4), new THREE.Vector3(...s.cam)], false, 'centripetal'); });
  let W = 1, H = 1, zSombra = 1e9; const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const medir = () => { W = document.documentElement.clientWidth; H = canvas.clientHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, chico ? 1.3 : 1.5)); renderer.setSize(W, H, false); css.setSize(W, H); }; medir(); addEventListener('resize', medir);
  const apuntado = (x, y) => { ndc.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(ndc, camera); return ray.intersectObjects(tocables, false)[0]?.object.userData.ir; };
  let enProyectos = false; addEventListener('click', e => { if (!enProyectos || e.target.closest('a, button, dialog, summary')) return; const q = apuntado(e.clientX, e.clientY); if (q) abrirDemo(q); });

  const cuadro = (dt, t) => {
    const l = leer(dt), i = l.i, sig = Math.min(MUROS.length - 1, i + 1), f = i === sig ? 0 : suave((l.f - .3) / .7), m = MUROS[i], s = MUROS[sig], aire = Math.max(1, 1.5 / (W / H));
    if (i < sig) curvas[i].getPoint(f, pos); else pos.set(...m.cam);
    /* en ventanas angostas la cámara abre el plano para que el muro entre entero */
    camera.fov = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(24)) * Math.min(1.75, aire))); camera.aspect = W / H;
    A.set(m.tx, m.ty - .1, m.z); B.set(s.tx, s.ty - .1, s.z); if (i < sig) curvas[i].getPoint(Math.min(1, f + .16), PA); else PA.copy(A);
    /* la mirada pasa del muro al camino y del camino al muro siguiente */
    const k1 = suave(f / .34), k2 = suave((f - .5) / .42); mira.copy(A).lerp(PA.setY(1.75), k1).lerp(B, k2);
    camera.position.copy(pos); camera.position.x += puntero.sx * .28; camera.position.y += -puntero.sy * .1 + (quieto() ? 0 : Math.sin(f * 24) * .018 * Math.sin(f * Math.PI)); camera.lookAt(mira); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    marcar(ids[f > .6 ? sig : i]);
    const zz = Math.round((camera.position.z - 8) / 4) * 4; if (zz !== zSombra) { zSombra = zz; sol.target.position.set(0, 1, zz); sol.position.copy(haciaSol).multiplyScalar(42).add(sol.target.position); sol.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; }
    if (!chico) MUROS.forEach((q, n) => { const o = n === i ? 1 - suave((f - .1) / .32) : n === sig ? suave((f - .62) / .3) : 0; q.o.visible = o > .01; q.el.style.opacity = o.toFixed(3); if (q.o2) { q.o2.visible = o > .01; q.o2.element.style.opacity = o.toFixed(3); } q.el.style.pointerEvents = o > .7 ? 'auto' : 'none'; });
    const cerca = Math.abs(camera.position.z - mM.z) < 24; maqueta.visible = cerca; enProyectos = (i === 3 && f < .3) || (i === 2 && f > .8);
    if (cerca && !quieto()) { web.offset.y = (1 - vis) * (1 - (.5 - .5 * Math.cos(t * .16)) * .72); maqueta.rotation.y = .28 + puntero.sx * .35; }
    const pr = $('.sobre') ? 1 : 0, ap = enProyectos && puntero.px >= 0 && !!apuntado(puntero.px, puntero.py); if (pr !== +ap) document.body.classList.toggle('sobre', ap);
    espejo.visible = !chico; rio.material.uniforms.t.value = quieto() ? 0 : t; renderer.render(scene, camera); if (!chico) css.render(escenaCss, camera);
  };
  cuadro(.016, 0); await renderer.compileAsync(scene, camera); bucle(cuadro); requestAnimationFrame(listo);
}
crear().catch(fallo);
