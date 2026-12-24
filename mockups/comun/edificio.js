/* ==========================================================================
   Chaná I, el edificio real: el mismo modelo del showroom, simplificado y
   comprimido (assets/maqueta/chana.bin, ver modelo.js). Se prepara recién al
   acercarse a Proyectos. Vive en la tarjeta y, al abrirla, en la ficha grande.
   ========================================================================== */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { cargarModelo } from './modelo.js';

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => 1 - Math.pow(1 - clamp(t), 3);
/* En los mockups, los fondos y el acento salen del CSS de cada propuesta */
const css = (v, d) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || d;
const DIA = new THREE.Color(css('--demo-dia', '#c6d0d6')), NOCHE = new THREE.Color(css('--marco', '#1a242d')), ACENTO = css('--demo-acento', '#e0a05a');
const ORDEN = ['PB', 'N1', 'N2', 'N3', 'AZ'];

/** Volúmenes simples a partir de contornos: las unidades que se tocan. */
const area = r => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return s / 2; };
class Prismas {
  p = []; n = [];
  tri(a, b, c, n) { this.p.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) this.n.push(...n); }
  prisma(contornos, y0, y1) {
    const anillos = contornos.map((f, i) => { const r = []; for (let k = 0; k < f.length; k += 2) r.push([f[k], f[k + 1]]); return (area(r) > 0) === (i === 0) ? r : r.reverse(); });
    for (const r of anillos) r.forEach((a, i) => {
      const b = r[(i + 1) % r.length], ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez); if (L < .01) return;
      const n = [ez / L, 0, -ex / L], A = [a[0], y0, a[1]], B = [b[0], y0, b[1]], C = [b[0], y1, b[1]], D = [a[0], y1, a[1]]; this.tri(A, C, B, n); this.tri(A, D, C, n);
    });
    const v = anillos.map(r => r.map(q => new THREE.Vector2(...q))), todos = v.flat();
    for (const t of THREE.ShapeUtils.triangulateShape(v[0], v.slice(1))) {
      let [a, b, c] = t.map(i => todos[i]); if ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) > 0) [b, c] = [c, b];
      this.tri([a.x, y1, a.y], [b.x, y1, b.y], [c.x, y1, c.y], [0, 1, 0]);
    }
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); return g; }
}

/* La cámara baja mientras el edificio se arma, piso por piso. */
const VISTA = {
  a: { pos: [84, 58, 34], look: [0, 9, 0], fov: 30, x: 0, y: .02 },
  b: { pos: [47, 27, 43], look: [0, 5.6, 0], fov: 30, x: .125, y: .04 },
  m: { fov: 40, x: -.02 }
};

/* La preparación se reparte en varios cuadros para que el scroll no se trabe. */
const respiro = () => new Promise(r => setTimeout(r, 24));

export async function crearEdificio(canvas, { chico = false, avance = () => {} } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }), dpr = Math.min(devicePixelRatio, chico ? 1.5 : 1.75);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const base = new URL('../../assets/maqueta/', import.meta.url);
  const [modelo, E] = await Promise.all([cargarModelo(avance), fetch(new URL('edificio.json', base)).then(r => r.json())]);

  await respiro();
  const scene = new THREE.Scene(), fondo = new THREE.Color().copy(DIA); scene.background = fondo;
  const pm = new THREE.PMREMGenerator(renderer), sala = new RoomEnvironment(), prev = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
  renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(prev); const listo = renderer.compileAsync(sala, new THREE.PerspectiveCamera()); renderer.setRenderTarget(null); await listo; prev.dispose();
  scene.environment = pm.fromScene(sala, .04).texture; pm.dispose(); await respiro();
  const camera = new THREE.PerspectiveCamera(30, 1, 2, 400);
  const sol = new THREE.DirectionalLight(0xfff0dc, 2.7); sol.position.set(-24, 42, 40); sol.castShadow = true;
  sol.shadow.mapSize.setScalar(chico ? 2048 : 3072); sol.shadow.bias = -.0004; sol.shadow.normalBias = .035; sol.shadow.radius = 2.5;
  Object.assign(sol.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 10, far: 110 });
  const cielo = new THREE.HemisphereLight(0xdbe8f2, 0xb9ada0, .5);
  scene.add(sol, cielo);
  const pisoM = new THREE.ShadowMaterial({ opacity: .3, color: 0x14241f }), suelo = new THREE.Mesh(new THREE.CircleGeometry(120, 48).rotateX(-Math.PI / 2), pisoM);
  suelo.position.y = -.1; suelo.receiveShadow = true; scene.add(suelo);

  // sombra de apoyo: suaviza el encuentro con el piso
  { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.filter = 'blur(14px)'; x.fillStyle = '#0d1d19'; x.fillRect(52, 78, 152, 100);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(53, 53).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: .55, depthWrite: false, toneMapped: false })); m.position.set(0, -.09, 0); m.renderOrder = -1; scene.add(m); }

  /* --- Materiales: las luces de noche salen del atributo «interior» del modelo --------------- */
  const uNoche = { value: 0 }, cortinas = [], vidrios = [];
  const encender = m => {
    m.onBeforeCompile = s => {
      s.uniforms.uNoche = uNoche;
      s.vertexShader = 'attribute float _int; varying float vInt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vInt = _int;');
      s.fragmentShader = 'varying float vInt; uniform float uNoche;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .66, .36) * vInt * uNoche;');
    };
    m.customProgramCacheKey = () => 'interior';
  };
  const mats = new Set(); modelo.traverse(o => { if (o.isMesh) mats.add(o.material); });
  mats.forEach(m => {
    m.envMapIntensity = .55;
    if (m.map) { m.map.anisotropy = 8; }
    if (m.name === 'vidrio') Object.assign(m, { color: new THREE.Color(0x3c5058), transparent: true, opacity: .5, roughness: .04, metalness: 0, envMapIntensity: 1.6, depthWrite: false }), vidrios.push(m);
    else if (m.name === 'baranda') Object.assign(m, { color: new THREE.Color(0x9cc2ba), transparent: true, opacity: .26, roughness: .04, envMapIntensity: 1.2, depthWrite: false, side: THREE.DoubleSide });
    else if (m.name === 'cortina') Object.assign(m, { color: new THREE.Color(0xf3efe8), transparent: true, opacity: .6, side: THREE.DoubleSide, depthWrite: false, emissive: new THREE.Color(0xffb56a), emissiveIntensity: 0 }), cortinas.push(m);
    else if (m.name === 'planta') { m.side = THREE.DoubleSide; m.envMapIntensity = .8; }
    if (m.name === 'metal') m.envMapIntensity = 1;
  });
  await respiro();
  const pisos = {}, conLuz = new Set();
  ORDEN.forEach(id => {
    const g = new THREE.Group(); scene.add(g); pisos[id] = g;
    const nodo = modelo.getObjectByName(id === 'N2' ? 'N1' : id), copia = id === 'N2' ? nodo.clone() : nodo.clone(); g.add(copia);
    if (id === 'N2') copia.position.y += 2.6;     // el piso 2 repite al 1
    copia.traverse(o => {
      if (!o.isMesh) return; const n = o.material.name, opaco = !['vidrio', 'baranda', 'cortina'].includes(n);
      o.castShadow = opaco; o.receiveShadow = opaco; if (!opaco) o.renderOrder = n === 'cortina' ? 1 : 2;
      if (o.geometry.attributes._int && opaco && n !== 'planta') { const k = o.material.uuid; if (!conLuz.has(k)) { conLuz.add(k); encender(o.material); } }
      else if (conLuz.has(o.material.uuid)) o.material = Object.assign(o.material.clone(), { onBeforeCompile() {}, customProgramCacheKey: () => 'liso' });
    });
  });

  /* --- Unidades: volumen que se toca y volumen encendido ------------------------------------- */
  const volM = new THREE.MeshBasicMaterial({ color: ACENTO, transparent: true, opacity: .62, depthTest: false, depthWrite: false, toneMapped: false }), invis = new THREE.MeshBasicMaterial({ visible: false }), picks = [];
  const unidades = E.units.map(u => {
    const z = E.floors.find(f => f.id === u.f).z, v = new Prismas(); u.core.forEach(q => v.prisma(q, z + .03, z + 2.38));
    const geo = v.geo(), pick = new THREE.Mesh(geo, invis), vol = new THREE.Mesh(geo, volM); vol.visible = false; vol.renderOrder = 6; pick.userData.u = u; picks.push(pick); u.vol = vol; pisos[u.f].add(pick, vol); return u;
  });

  /* --- Estado -------------------------------------------------------------------------------- */
  const mouse = { x: 0, y: 0, sx: 0, sy: 0, ndc: new THREE.Vector2(9, 9) }, giro = { v: 0, to: 0 }, pisoSel = { id: null, k: 0 }, sube = Object.fromEntries(ORDEN.map(k => [k, 0]));
  let W = 1, H = 1, retrato = false, tarjeta = true, p = 0, noche = 1, nocheTo = 1, sel = null, hov = null, borde = null, sucia = true, firma = '';
  const v3 = (f, t) => new THREE.Vector3(...VISTA.a[f].map((v, i) => lerp(v, VISTA.b[f][i], t)));

  function aplicar(dt, quieto) {
    const t = ease(p), k = q => 1 - Math.exp(-dt * q); let mov = false;
    noche = Math.abs(nocheTo - noche) < .003 ? nocheTo : noche + (nocheTo - noche) * k(quieto ? 60 : 3.2);
    uNoche.value = noche * lerp(3.6, 1.05, pisoSel.k); vidrios.forEach(m => { m.opacity = lerp(.5, .2, noche); }); cortinas.forEach(m => { m.emissiveIntensity = noche * .75; }); fondo.copy(DIA).lerp(NOCHE, noche); sol.intensity = lerp(2.7, .85, noche); sol.color.set(0xfff0dc).lerp(new THREE.Color(0x9fb9ff), noche); cielo.intensity = lerp(.45, .3, noche);
    scene.environmentIntensity = lerp(.8, .3, noche); pisoM.opacity = lerp(.3, .5, noche);

    // los pisos bajan uno tras otro al entrar; al elegir uno, los de arriba se levantan
    const idx = ORDEN.indexOf(pisoSel.id);
    ORDEN.forEach((id, i) => {
      const cae = 1 - ease((p * 1.45 - .12 - i * .16) / .5), to = idx >= 0 && i > idx ? 1 : 0, antes = sube[id];
      sube[id] = Math.abs(to - antes) < .002 ? to : antes + (to - antes) * k(7);
      const y = (i ? cae * (10 + i * 9) : 0) + sube[id] * (40 + i * 8), g = pisos[id];
      if (Math.abs(g.position.y - y) > .0005) { g.position.y = y; mov = true; }
      const ve = sube[id] < .97 && cae < .985 || !i; if (g.visible !== ve) { g.visible = ve; mov = true; }
      const da = sube[id] < .03; if (g.da !== da) { g.da = da; g.traverse(o => { if (o.isMesh && o.receiveShadow) o.castShadow = da; }); mov = true; }
    });

    giro.v += (giro.to - giro.v) * k(7); pisoSel.k += ((pisoSel.id ? 1 : 0) - pisoSel.k) * k(5);
    mouse.sx += ((quieto ? 0 : mouse.x) - mouse.sx) * k(4); mouse.sy += ((quieto ? 0 : mouse.y) - mouse.sy) * k(4);
    const look = v3('look', t), sph = new THREE.Spherical().setFromVector3(v3('pos', t).sub(look));
    let fov = lerp(VISTA.a.fov, VISTA.b.fov, t), x = lerp(VISTA.a.x, VISTA.b.x, t), y = lerp(VISTA.a.y, VISTA.b.y, t) - pisoSel.k * .055;
    // ventanas más cuadradas: se abre el plano y sube el edificio, para que entre entero junto al panel
    const cuad = retrato || tarjeta ? 1 : Math.max(1, 1.62 / (W / H));
    if (cuad > 1) { fov = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(fov / 2)) * cuad)); y -= Math.min(.16, (cuad - 1) * .45); }
    if (tarjeta) { x = 0; y = .015; fov = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(12.5)) * Math.max(1, 1.45 / (W / H)))); }
    else if (retrato) {
      x = VISTA.m.x; fov = VISTA.m.fov;
      if (borde) { const libre = Math.max(110, borde[1] - borde[0]); y = (borde[0] + borde[1]) / 2 / H - .5; fov = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(fov / 2)) * Math.max(1, .5 * H / libre, .8 * H / W))); }
    }
    sph.theta += giro.v + mouse.sx * (tarjeta ? .42 : .05); sph.phi = clamp(sph.phi - mouse.sy * .03 - pisoSel.k * .42, .2, 1.5); sph.radius *= 1 - pisoSel.k * .06;
    camera.position.setFromSpherical(sph).add(look); camera.lookAt(look); camera.fov = fov; camera.aspect = W / H;
    camera.setViewOffset(W, H, -x * W, -y * H, W, H); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    if (mov) renderer.shadowMap.needsUpdate = true;
    const f = [...camera.position.toArray(), fov, x, y, W, H, noche].map(v => v.toFixed(4)).join(), cambio = f !== firma || mov; firma = f; return cambio;
  }

  const ray = new THREE.Raycaster();
  const pintar = () => { unidades.forEach(u => { u.vol.visible = u === sel || u === hov; }); sucia = true; };
  scene.traverse(o => { if (o.isMesh && o.castShadow) o.material.shadowSide = THREE.DoubleSide; });
  const tono = () => { renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = lerp(.84, 1.05, noche); };
  const dibujar = () => { tono(); renderer.render(scene, camera); };
  // compila y sube todo de a poco, dibujando en un solo píxel, para que el primer cuadro real sea fluido
  aplicar(.016, true); tono(); await renderer.compileAsync(scene, camera); await respiro();
  for (const m of mats) if (m.map) { renderer.initTexture(m.map); await respiro(); }
  const ver = ORDEN.map(id => pisos[id].visible); ORDEN.forEach(id => { pisos[id].visible = false; });
  for (const id of ORDEN) {
    pisos[id].visible = true; pisos[id].traverse(o => { o.frustumCulled = false; });
    renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); dibujar(); renderer.setScissorTest(false);
    pisos[id].traverse(o => { o.frustumCulled = true; }); pisos[id].visible = false; await respiro();
  }
  ORDEN.forEach((id, i) => { pisos[id].visible = ver[i]; });

  return {
    unidades,
    medir() { W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; retrato = W / H < .85; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); sucia = true; },
    /** En la tarjeta el edificio va centrado y gira con el cursor; en la ficha deja lugar al panel. */
    enTarjeta(v) { tarjeta = v; giro.to = giro.v = 0; borde = null; mouse.x = mouse.y = 0; if (v) { mouse.sx = mouse.sy = 0; } sucia = true; },
    avance(v) { p = v; },
    /** Avanza y dibuja si algo cambió, o si se lo piden por venir de la otra escena. */
    cuadro(dt, quieto, forzar) { if (forzar) renderer.shadowMap.needsUpdate = true; if (!aplicar(dt, quieto) && !sucia && !forzar) return false; sucia = false; dibujar(); return true; },
    mouse(x, y) { const r = canvas.getBoundingClientRect(); mouse.x = clamp((x - r.left) / r.width * 2 - 1, -1, 1); mouse.y = clamp((y - r.top) / r.height * 2 - 1, -1, 1); mouse.ndc.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2); },
    centrar() { mouse.x = mouse.y = 0; },
    pasar() {
      ray.setFromCamera(mouse.ndc, camera);
      const r = ray.intersectObjects(picks.filter(q => q.parent.visible && (!pisoSel.id || q.userData.u.f === pisoSel.id)), false)[0], u = r ? r.object.userData.u : null;
      if (u !== hov) { hov = u; pintar(); } return u;
    },
    soltar() { if (hov) { hov = null; pintar(); } },
    elegir(c) { sel = unidades.find(u => u.c === c) || null; pintar(); return sel; },
    piso(id) { pisoSel.id = id; hov = null; volM.depthTest = !!id; pintar(); },
    noche(v) { nocheTo = v ? 1 : 0; },
    girar(d) { giro.to = clamp(giro.to + d, -Math.PI, Math.PI); }, enderezar() { giro.to = 0; },
    franja(a, b) { if (!borde) borde = [a, b]; borde[0] = a; borde[1] += (b - borde[1]) * .18; },
    info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles })
  };
}
