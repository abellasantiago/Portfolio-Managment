/* ==========================================================================
   Lamas: 960 piezas de metal que acompañan toda la página. En la portada son
   una pared de láminas que el cursor abre; al bajar se desarman y forman otra
   cosa en cada sección: un relieve de barras, dos anillos y, en Aptitudes, una
   figura por área. En Contacto vuelven a ser la pared, abierta.
   ========================================================================== */
import * as THREE from 'three';

const N = 960, TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, suave = t => t * t * (3 - 2 * t);
const azar = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const LUZ = new THREE.Color(0xffb56b), PAPEL = 0x10161c;

/* --- Figuras de Aptitudes: 960 piezas dentro de una esfera de radio 1 ------------------------------
   Cada pieza: posición (3), giro (4), tamaño (3) y cuánto brilla (1). */
function figura(pieza) {
  const f = new Float32Array(N * 11), e = new THREE.Euler(), q = new THREE.Quaternion();
  for (let i = 0; i < N; i++) { const { p, r = [0, 0, 0], s, l = 0 } = pieza(i); q.setFromEuler(e.set(r[0], r[1], r[2], 'YXZ')); f.set([...p, q.x, q.y, q.z, q.w, ...s, l], i * 11); }
  return f;
}
const FIGURAS = {
  // Gestión: una torre que gira piso a piso, con ventanas encendidas
  gestion: () => figura(i => {
    const piso = Math.floor(i / 64), lado = Math.floor(i % 64 / 16), k = (i % 16 - 7.5) / 16, m = .44 - piso * .008, a = lado * Math.PI / 2 + piso * .075;
    const x = k * 2 * m, z = m; return { p: [x * Math.cos(a) + z * Math.sin(a), (piso - 7) * .128, z * Math.cos(a) - x * Math.sin(a)], r: [0, a, 0], s: [.034, .108, .05], l: azar(i) > .8 ? .9 : 0 };
  }),
  // Finanzas: barras apiladas que suben
  finanzas: () => figura(i => {
    const c = i % 12, f = Math.floor(i / 12) % 8, n = Math.floor(i / 96), h = (.16 + 1.25 * (c / 11) ** 1.5 + .2 * Math.sin(c * 1.9 + f * .8) * (.35 + c / 16) + f * .02) / 10;
    return { p: [(c - 5.5) * .15, -.75 + h * (n + .5), (3.5 - f) * .15], s: [.105, h * .82, .105], l: n === 9 ? .95 : 0 };
  }),
  // Herramientas: una planilla, con encabezados y celdas marcadas
  herramientas: () => figura(i => {
    const c = i % 24, f = Math.floor(i / 24), titulo = f === 0 || c === 0, marca = !titulo && azar(i * 3) > .93, x = (c - 11.5) * .083, y = (19.5 - f) * .036;
    return { p: [x, y, .2 * Math.cos(x * 1.7) - .1 + (marca ? .09 : 0)], r: [0, x * .33, 0], s: [.074, .028, marca ? .09 : .018], l: titulo ? .75 : marca ? 1 : 0 };
  }),
  // Programación: </>
  programacion: () => figura(i => {
    const T = [[-.5, .42, -.95, 0], [-.95, 0, -.5, -.42], [.2, .6, -.2, -.6], [.5, .42, .95, 0], [.95, 0, .5, -.42]][i % 5], j = Math.floor(i / 5), k = (j % 24 + .5) / 24, w = Math.floor(j / 24);
    const dx = T[2] - T[0], dy = T[3] - T[1], L = Math.hypot(dx, dy), a = Math.atan2(dy, dx), o = (w % 2 - .5) * .075, z = (Math.floor(w / 2) - 1.5) * .085;
    return { p: [T[0] + dx * k - dy / L * o, T[1] + dy * k + dx / L * o, z], r: [0, 0, a], s: [L / 24 * .8, .062, .07], l: i % 5 === 2 ? .9 : 0 };
  }),
  // Idiomas: un globo con dos arcos encendidos
  idiomas: () => figura(i => {
    if (i >= 800) { const b = i >= 880 ? 1 : 0, a = (i - 800) % 80 / 80 * TAU, inc = b ? .5 : -.42, y = Math.sin(a) * Math.sin(inc), x = Math.cos(a), z = Math.sin(a) * Math.cos(inc); return { p: [x, y, z], r: [0, Math.atan2(x, z), 0], s: [.05, .016, .016], l: 1 }; }
    const y = 1 - (i + .5) / 400, r = Math.sqrt(1 - y * y), a = i * 2.399963, x = Math.cos(a) * r, z = Math.sin(a) * r; return { p: [x * .78, y * .78, z * .78], r: [-Math.asin(y), Math.atan2(x, z), 0], s: [.055, .055, .03] };
  })
};

/** Un estudio mínimo para los reflejos: dos paneles fríos y uno cálido sobre negro. */
function estudio(renderer) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x06090c);
  const panel = (c, k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  panel(0xc9d5de, 4, 3, 9, -8, 3, 5); panel(0x9db8cc, 2.2, 2, 9, 8, 2, 6); panel(0xffc88f, 1.6, 5, 5, 5, -4, -7);
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(s, .03).texture; pm.dispose(); return t;
}

export function crearLamas(canvas, { chico = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.setClearColor(PAPEL);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 1, 60); scene.environment = estudio(renderer); scene.environmentIntensity = .75; scene.fog = new THREE.Fog(PAPEL, 16, 30);

  const brillo = new THREE.InstancedBufferAttribute(new Float32Array(N), 1), geo = new THREE.BoxGeometry(1, 1, 1); geo.setAttribute('aBrillo', brillo);
  const metal = new THREE.MeshStandardMaterial({ color: 0x5d6b76, metalness: .82, roughness: .36 });
  metal.onBeforeCompile = s => {
    s.vertexShader = 'attribute float aBrillo; varying float vBrillo;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBrillo = aBrillo;');
    s.fragmentShader = 'varying float vBrillo;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1., .5, .17) * vBrillo;');
  };
  const malla = new THREE.InstancedMesh(geo, metal, N); malla.frustumCulled = false; scene.add(malla);

  const fondo = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uP: { value: new THREE.Vector2() }, uTodo: { value: 0 }, uMuro: { value: 1 }, uLuz: { value: LUZ } },
    vertexShader: 'varying vec2 v; void main() { v = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 v; uniform vec2 uP; uniform float uTodo, uMuro; uniform vec3 uLuz;
      void main() {
        vec2 d = (v - uP) * vec2(.42, .2); float cerca = exp(-dot(d, d));
        float piso = uTodo * smoothstep(3.5, -5., v.y);
        gl_FragColor = vec4(vec3(.004, .008, .012) + uLuz * (cerca * (1.15 - .75 * uTodo) + piso * .34), uMuro);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), fondo); pared.position.z = -1.8; pared.renderOrder = -1; scene.add(pared);
  const atras = new THREE.PointLight(LUZ, 26, 9, 1.7), frente = new THREE.PointLight(0xdfeaf2, 14, 12, 1.8), alta = new THREE.DirectionalLight(0xa9c4d8, 1.1); alta.position.set(-6, 5, 6); scene.add(atras, frente, alta);

  /* --- Estado: cada pieza persigue su lugar en la forma actual, cada una a su ritmo ------------------ */
  const MAX = 72, ang = new Float32Array(MAX), vel = new Float32Array(MAX), P = new Float32Array(N * 11), meta = new Float32Array(11), ritmo = Float32Array.from({ length: N }, (_, i) => 1.5 + azar(i + 9) * 3.2);
  const q = { x: 0, y: 0, hay: false }, foco = { x: 0, y: 0 }, cam = { y: 0, m: 0, baja: 0 }, suelo = { x: 0, z: 0 }, hechas = {}, rayo = new THREE.Raycaster(), ndc = new THREE.Vector2(), piso = new THREE.Plane(new THREE.Vector3(0, 1, 0), 2.6), toque = new THREE.Vector3();
  const M = new THREE.Matrix4(), v = new THREE.Vector3(), g = new THREE.Quaternion(), s = new THREE.Vector3();
  let W = 1, H = 1, ancho = 1, alto = 1, cols = 1, filas = 1, paso = .3, t = 0, todo = 0, todoA = 0, muro = 1, forma = 'muro', desde = 9, dpr = Math.min(devicePixelRatio, chico ? 1.25 : 1.6), lento = 0, primero = true, bajaA = 0;

  function colocar(dt, fijo) {
    const k = r => fijo ? 1 : 1 - Math.exp(-dt * r), esMuro = forma === 'muro', fig = FIGURAS[forma] && (hechas[forma] ??= FIGURAS[forma]());
    desde += fijo ? 9 : dt; todo += (todoA - todo) * k(2.4); muro += ((esMuro ? 1 : 0) - muro) * k(esMuro ? 1.6 : 4);
    // sin cursor, la luz se pasea despacio
    const fx = q.hay ? q.x * ancho / 2 : Math.sin(t * .22 + .9) * ancho * .3, fy = q.hay ? q.y * alto / 2 : .4; foco.x += (fx - foco.x) * k(5); foco.y += (fy - foco.y) * k(5);
    // la cámara sube para mirar el relieve
    cam.y += ((forma === 'campo' ? 2.2 : fig ? 1.3 : 0) - cam.y) * k(2.2); cam.m += ((forma === 'campo' ? .8 : 0) - cam.m) * k(2.2);
    // el relieve entra desde abajo, a la par del texto de Perfil
    cam.baja += ((forma === 'campo' ? bajaA : 0) - cam.baja) * k(9); camera.setViewOffset(W, H, 0, -cam.baja, W, H);
    camera.position.set(foco.x * .05, cam.y + foco.y * .04, 14); camera.lookAt(0, cam.m, 0); camera.updateMatrixWorld();

    const radio = Math.min(1.9, ancho * .2);
    if (esMuro) for (let i = 0; i < cols; i++) {
      const x = (i - (cols - 1) / 2) * paso, d = (x - foco.x) / radio, reposo = .4 + .13 * Math.sin(x * .75 + t * .4), base = lerp(reposo, 1.02 + .16 * Math.sin(x * .6 - t * .5), todo), a = lerp(base, 1.3, Math.exp(-d * d));
      if (fijo) { ang[i] = a; vel[i] = 0; } else { vel[i] += ((a - ang[i]) * 46 - vel[i] * 9.5) * dt; ang[i] += vel[i] * dt; }
    }
    if (forma === 'campo') {
      ndc.set(foco.x / ancho * 2, clamp(foco.y / alto * 2, -.95, -.05)); rayo.setFromCamera(ndc, camera);
      if (rayo.ray.intersectPlane(piso, toque)) { suelo.x = toque.x; suelo.z = Math.max(-5, toque.z); }
    }
    // figuras: a la derecha en pantallas anchas, arriba en las verticales
    const vertical = ancho < alto, R = vertical ? Math.min(ancho * .4, alto * .185) : Math.min(ancho * .23, alto * .36), cx = vertical ? 0 : ancho * .235, cy = vertical ? alto * .205 : -alto * .035;
    const plana = forma === 'herramientas' || forma === 'programacion', yaw = plana ? Math.sin(t * .45) * .45 - .25 + foco.x * .04 : forma === 'finanzas' ? -.5 + Math.sin(t * .3) * .3 + foco.x * .05 : t * .22 + foco.x * .1, c = Math.cos(yaw), sn = Math.sin(yaw), ch = Math.cos(yaw / 2), sh = Math.sin(yaw / 2);
    const anchoCampo = Math.max(ancho * 1.55, 9), calma = suave(clamp((desde - 1.3) / 1.5));

    for (let i = 0; i < N; i++) {
      if (esMuro) {
        const col = i % cols, f = Math.floor(i / cols), h = alto * 1.35 / filas, a = -ang[col] / 2, ve = f < filas ? 1 : 0;
        meta[0] = (col - (cols - 1) / 2) * paso; meta[1] = (Math.min(f, filas - 1) - (filas - 1) / 2) * h; meta[2] = 0; meta[3] = 0; meta[4] = Math.sin(a); meta[5] = 0; meta[6] = Math.cos(a); meta[7] = paso * 1.16 * ve; meta[8] = h * ve; meta[9] = .022 * ve; meta[10] = 0;
      } else if (forma === 'campo') {
        const col = i % 40, f = Math.floor(i / 40), x = (col - 19.5) / 40 * anchoCampo, z = (f - 17) * .56, dx = x - suelo.x, dz = z - suelo.z, cerca = Math.exp(-(dx * dx + dz * dz) * .32);
        const h = .14 + .62 * (1 + Math.sin(x * .62 + t * .5) * Math.cos(z * .55 - t * .32)) * (.55 + .45 * Math.sin(x * .21 - z * .3)) + azar(i) * .22 + cerca * 1.5;
        meta[0] = x; meta[1] = -2.6 + h / 2; meta[2] = z; meta[3] = meta[4] = meta[5] = 0; meta[6] = 1; meta[7] = anchoCampo / 40 * .5; meta[8] = h; meta[9] = .2; meta[10] = cerca * .75;
      } else if (forma === 'anillo') {
        const b = i % 2, a = (i >> 1) / 480 * TAU + t * (b ? .07 : -.05), r = (b ? .72 : .5) * Math.max(alto, ancho * .62), x = Math.cos(a) * r, y = Math.sin(a) * r, inc = b ? .95 : 1.2, onda = Math.sin(a * 6 + t) * .12;
        meta[0] = x + ancho * .12; meta[1] = y * Math.cos(inc) + x * .22; meta[2] = -y * Math.sin(inc) - 2 + onda; meta[3] = 0; meta[4] = Math.sin(a / 2); meta[5] = 0; meta[6] = Math.cos(a / 2); meta[7] = .03; meta[8] = .5 + .35 * Math.sin(a * 5 - t * .8); meta[9] = .16; meta[10] = Math.max(0, Math.sin(a * 2 + t * .4) - .86) * 5;
      } else {
        const j = i * 11, x = fig[j], z = fig[j + 2], a = fig[j + 3], b = fig[j + 4], d = fig[j + 5], w = fig[j + 6], rx = x * c + z * sn, rz = z * c - x * sn;
        meta[0] = cx + rx * R; meta[1] = cy + fig[j + 1] * R; meta[2] = rz * R;
        meta[3] = ch * a + sh * d; meta[4] = ch * b + sh * w; meta[5] = ch * d - sh * a; meta[6] = ch * w - sh * b;
        // el cursor separa las piezas y las enciende
        const dx = meta[0] - foco.x, dy = meta[1] - foco.y, cerca = q.hay ? Math.exp(-(dx * dx + dy * dy) * 2.6) : 0;
        meta[0] += rx * R * cerca * .35; meta[1] += fig[j + 1] * R * cerca * .35; meta[2] += rz * R * cerca * .35 + cerca * .25;
        meta[7] = fig[j + 7] * R; meta[8] = fig[j + 8] * R; meta[9] = fig[j + 9] * R; meta[10] = fig[j + 10] * .85 + cerca * .3;
      }
      const o = i * 11, e = fijo ? 1 : 1 - Math.exp(-dt * lerp(ritmo[i], 16, calma)), signo = P[o + 3] * meta[3] + P[o + 4] * meta[4] + P[o + 5] * meta[5] + P[o + 6] * meta[6] < 0 ? -1 : 1;
      for (let j = 0; j < 11; j++) P[o + j] += ((j > 2 && j < 7 ? meta[j] * signo : meta[j]) - P[o + j]) * e;
      // en el viaje, las piezas giran un poco alrededor del centro
      if (!fijo && calma < 1) { const w = (1 - calma) * dt * (azar(i + 5) - .35) * .9, x = P[o], z = P[o + 2]; P[o] += z * w; P[o + 2] -= x * w; }
      M.compose(v.set(P[o], P[o + 1], P[o + 2]), g.set(P[o + 3], P[o + 4], P[o + 5], P[o + 6]).normalize(), s.set(P[o + 7], P[o + 8], P[o + 9])).toArray(malla.instanceMatrix.array, i * 16); brillo.array[i] = P[o + 10];
    }
    malla.instanceMatrix.needsUpdate = brillo.needsUpdate = true;
    pared.visible = muro > .01; fondo.uniforms.uMuro.value = muro; fondo.uniforms.uP.value.set(foco.x * 1.12, foco.y * 1.1); fondo.uniforms.uTodo.value = todo;
    metal.metalness = lerp(.5, .82, muro); metal.color.setHex(0x5d6b76).multiplyScalar(lerp(1.5, 1, muro)); alta.intensity = lerp(2.6, 1.1, muro); atras.intensity = 26 * muro; atras.position.set(foco.x, foco.y, -1.1); frente.intensity = lerp(26, 14, muro);
    if (forma === 'campo') frente.position.set(suelo.x, 0, suelo.z + 1.2); else frente.position.set(foco.x - 1.2, foco.y + .8, 2.6);
  }
  return {
    medir() {
      W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
      alto = 2 * 14 * Math.tan(Math.PI / 12); ancho = alto * W / H; paso = clamp(ancho / 40, .2, .42); const m = Math.min(MAX, Math.ceil(ancho * 1.12 / paso) + 2); if (m !== cols) primero = true; cols = m; filas = Math.floor(N / cols);
    },
    mouse(x, y) { if (x === undefined) { q.hay = false; return; } q.x = x / W * 2 - 1; q.y = 1 - y / H * 2; q.hay = true; },
    /** 'muro', 'campo', 'anillo' o una de FIGURAS. Con abierta = true, la pared deja pasar toda la luz. Devuelve si cambió. */
    formar(f, abierta = false) { const a = abierta ? 1 : 0; if (f === forma && a === todoA) return false; if (f !== forma) desde = 0; forma = f; todoA = a; return true; },
    /** Cuántos píxeles más abajo se dibuja el relieve. */
    bajar(px) { bajaA = px; },
    cuadro(dt, fijo) {
      t += fijo ? 0 : dt; colocar(dt, fijo || primero); primero = false; renderer.render(scene, camera);
      if (!fijo) { lento = dt > .036 ? lento + 1 : Math.max(0, lento - 2); if (lento > 40 && dpr > .8) { dpr *= .8; lento = 0; this.medir(); } }
    }
  };
}
