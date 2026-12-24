/* Chaná I, el edificio real, para la demo de Proyectos.
   taller.js decide la cámara (ver MINI y GRANDE), el piso que se abre y si es de noche. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { cargarModelo } from '../js/modelo.js';

const lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp, respiro = () => new Promise(r => setTimeout(r, 16));
const PISOS = ['PB', 'N1', 'N2', 'N3', 'AZ'];
const rgb = h => { const c = new THREE.Color(); c.setStyle(h, THREE.LinearSRGBColorSpace); return c; };   // colores de pantalla, sin convertir
const FONDO = { noche: rgb('#1d232c'), dia: rgb('#e9ecef') };   // los mismos de --tarjeta en taller.css

const VERT_PISO = `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
void main() { vUv = textureMatrix * vec4(position, 1.); vW = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const FRAG_PISO = `uniform sampler2D tDiffuse; uniform vec3 uFondo; uniform float uT, uBrillo; varying vec4 vUv; varying vec3 vW;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main() {
  vec2 uv = vUv.xy / vUv.w; vec4 r = vec4(0.);
  float n = ruido(vW.xz * 1.6 + uT * .25) - .5, m = ruido(vW.xz * vec2(.35, .5) - uT * .08);
  for (int i = -4; i <= 4; i++) r += texture2D(tDiffuse, uv + vec2(n * .012, float(i) * .0045 + n * .02));
  r /= 9.; gl_FragColor = vec4(r.rgb / max(r.a, .001), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  vec3 c = mix(uFondo, gl_FragColor.rgb, r.a * uBrillo * (.55 + .6 * m));
  gl_FragColor = vec4(c + (h(gl_FragCoord.xy) - .5) / 255., 1.);
}`;

export async function crearEscena(canvas, { chico = false, quieto = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }), maximo = Math.min(devicePixelRatio, 1.5); let dpr = maximo;
  renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const modelo = await cargarModelo(); await respiro();
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .5, 1200); camera.layers.enable(1);
  { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose(); } await respiro();

  const sol = new THREE.DirectionalLight(0xfff0dc, 2); sol.position.set(-24, 42, 40); sol.castShadow = true; sol.shadow.mapSize.setScalar(chico ? 1024 : 2048);
  Object.assign(sol.shadow, { bias: -.0004, normalBias: .035, radius: 2.5 }); Object.assign(sol.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 10, far: 110 });
  const amb = new THREE.HemisphereLight(0xdbe8f2, 0x8a8f96, .5); scene.add(sol, amb);

  /* Fondo liso: solo lo ve la cámara, no el reflejo (capa 1) */
  const fondo = new THREE.Color();
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(900, 16, 8), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uFondo: { value: fondo } }, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform vec3 uFondo; float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } void main() { gl_FragColor = vec4(uFondo + (h(gl_FragCoord.xy) - .5) / 255., 1.); }' }));
  cielo.layers.set(1); cielo.renderOrder = -10; scene.add(cielo);

  const piso = new Reflector(new THREE.CircleGeometry(700, 72), { textureWidth: 512, textureHeight: 512, multisample: 0, shader: { name: 'Piso', vertexShader: VERT_PISO, fragmentShader: FRAG_PISO,
    uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uFondo: { value: fondo }, uT: { value: 0 }, uBrillo: { value: .6 } } } });
  piso.rotation.x = -Math.PI / 2; piso.position.y = -.14; scene.add(piso); const uP = piso.material.uniforms;
  const sombraM = new THREE.ShadowMaterial({ color: 0x14202e, opacity: 0 }), sombra = new THREE.Mesh(new THREE.CircleGeometry(90, 40).rotateX(-Math.PI / 2), sombraM); sombra.position.y = -.1; sombra.receiveShadow = true; sombra.layers.set(1); scene.add(sombra);

  /* Materiales, con las luces interiores */
  const uLuz = { value: 0 }, vidrios = [], cortinas = [], mats = new Map();
  const preparar = (m, luz) => { const id = m.uuid + luz; if (mats.has(id)) return mats.get(id); const n = m.name; m = m.clone(); m.name = n; mats.set(id, m); m.envMapIntensity = .55; m.shadowSide = THREE.DoubleSide; if (m.map) m.map.anisotropy = 8;
    if (n === 'vidrio') { Object.assign(m, { color: new THREE.Color(0x3c5058), transparent: true, roughness: .04, metalness: 0, envMapIntensity: 1.6, depthWrite: false }); vidrios.push(m); }
    else if (n === 'baranda') Object.assign(m, { color: new THREE.Color(0x9cc2ba), transparent: true, opacity: .26, roughness: .04, envMapIntensity: 1.2, depthWrite: false, side: THREE.DoubleSide });
    else if (n === 'cortina') { Object.assign(m, { color: new THREE.Color(0xf3efe8), transparent: true, opacity: .6, side: THREE.DoubleSide, depthWrite: false, emissive: new THREE.Color(0xffb56a) }); cortinas.push(m); }
    else if (n === 'planta') m.side = THREE.DoubleSide;
    if (luz) m.onBeforeCompile = s => { s.uniforms.uLuz = uLuz; s.vertexShader = 'attribute float _int; varying float vInt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vInt = _int;');
      s.fragmentShader = 'varying float vInt; uniform float uLuz;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .47, .16) * vInt * uLuz;'); };
    m.customProgramCacheKey = () => 'taller' + luz; return m; };
  const grupos = {};
  for (const id of PISOS) {
    const g = new THREE.Group(), c = modelo.getObjectByName(id === 'N2' ? 'N1' : id).clone(); g.add(c); scene.add(g); grupos[id] = g; if (id === 'N2') c.position.y += 2.6;
    c.traverse(o => { if (!o.isMesh) return; const n = o.material.name, opaco = !['vidrio', 'baranda', 'cortina'].includes(n); o.castShadow = o.receiveShadow = opaco; if (!opaco) o.renderOrder = n === 'cortina' ? 1 : 2; o.material = preparar(o.material, !!(o.geometry.attributes._int && opaco && n !== 'planta')); });
    await respiro();
  }

  const S = { th: .8, el: .1, r: 60, ly: 6, x: 0, y: 0, fov: 30 }, raton = { x: 0, y: 0, sx: 0, sy: 0 }, sube = Object.fromEntries(PISOS.map(p => [p, 0]));
  let W = 1, H = 1, t = 0, elegido = null, primero = true, nocheK = 0, nocheA = 0; const mez = new THREE.Color(), DIA = new THREE.Color(0xfff0dc), LUNA = new THREE.Color(0x8fb0e8), mira = new THREE.Vector3(), esf = new THREE.Spherical();

  return {
    medir() { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); const k = chico ? .4 : .55; piso.getRenderTarget().setSize(Math.round(W * dpr * k), Math.round(H * dpr * k)); },
    /** Baja la resolución si el equipo no llega a dibujar fluido. */
    aliviar() { if (dpr <= .8) return false; dpr = Math.max(.8, dpr - .35); this.medir(); return true; }, raton(x, y) { raton.x = x; raton.y = y; }, piso(id) { elegido = id; }, noche(v) { nocheA = v ? 1 : 0; },
    saltar(E) { Object.assign(S, E); },
    /** E es la cámara que pide taller.js. */
    cuadro(E, dt) {
      const k = q => primero || quieto ? 1 : 1 - Math.exp(-dt * q), a = k(chico ? 9 : 14); for (const c in S) S[c] += (E[c] - S[c]) * a;
      t += quieto ? 0 : dt; nocheK += (nocheA - nocheK) * k(3); raton.sx += (raton.x - raton.sx) * k(2.6); raton.sy += (raton.y - raton.sy) * k(2.6);
      const dia = 1 - nocheK, luz = nocheK;
      uP.uFondo.value.copy(fondo.lerpColors(FONDO.noche, FONDO.dia, dia)); uP.uT.value = t; uP.uBrillo.value = lerp(.42, .16, dia);
      sol.intensity = lerp(.75, 2.7, dia); sol.color.copy(mez.lerpColors(LUNA, DIA, dia)); amb.intensity = lerp(.14, .45, dia); scene.environmentIntensity = lerp(.26, .8, dia); renderer.toneMappingExposure = lerp(1.12, .84, dia); sombraM.opacity = dia * .3;
      uLuz.value = luz * lerp(2.8, 1.3, elegido ? 1 : 0); vidrios.forEach(m => { m.opacity = lerp(.5, .2, luz); }); cortinas.forEach(m => { m.emissiveIntensity = luz * .55; });
      const idx = PISOS.indexOf(elegido); let mueve = primero;
      PISOS.forEach((id, i) => { const va = idx >= 0 && i > idx ? 1 : 0, y0 = sube[id]; sube[id] = Math.abs(va - y0) < .002 ? va : y0 + (va - y0) * k(6); if (sube[id] !== y0) mueve = true; const g = grupos[id]; g.position.y = sube[id] * (36 + i * 8); g.visible = sube[id] < .97; const da = sube[id] < .03; if (g.da !== da) { g.da = da; g.traverse(o => { if (o.isMesh && o.receiveShadow) o.castShadow = da; }); mueve = true; } });
      if (mueve) renderer.shadowMap.needsUpdate = true;
      mira.set(0, S.ly, 0); esf.set(S.r, clamp(Math.PI / 2 - S.el - (elegido ? .3 : 0) + raton.sy * .018, .12, 1.545), S.th + raton.sx * .07 + (quieto ? 0 : Math.sin(t * .12) * .025));
      camera.position.setFromSpherical(esf).add(mira); camera.lookAt(mira); camera.fov = S.fov; camera.aspect = W / H; camera.setViewOffset(W, H, -S.x * W, -S.y * H, W, H); camera.updateProjectionMatrix(); cielo.position.copy(camera.position);
      primero = false; renderer.render(scene, camera);
    },
    async calentar() { await renderer.compileAsync(scene, camera); for (const m of mats.values()) if (m.map) { renderer.initTexture(m.map); await respiro(); } }
  };
}
