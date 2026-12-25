/* Los hilos 3D que acompañan toda la página: un haz de hebras satinadas, siempre el mismo, que cambia de forma en cada sección.
   Portada: una cinta alrededor de la foto. Perfil: un nudo. Experiencia y Educación: ondas. Aptitudes: un renglón por área.
   Contacto: un lazo infinito. Cerca del cursor se abren y después vibran, como cuerdas; un click manda una onda. */
import * as THREE from 'three';

const S = 18, L = 240, N = S * L, LADOS = 9, P = 7;   // hebras, puntos de cada una, caras del tubo; datos por punto: posición 3, radio, frente 3
const LEJOS = 26, FOV = 24, FILAS = 5;                // la cámara, y los renglones de Aptitudes
const { sin, cos, exp, min, max, abs, PI } = Math, V = PI * 2;
const tope = (v, a = 0, b = 1) => min(b, max(a, v)), suave = v => v * v * v * (v * (v * 6 - 15) + 10);
const fila = s => min(FILAS - 1, s * FILAS / S | 0);

/** Rectángulo de esquinas redondas, para la foto. */
function rectangulo(w, h, r) {
  const s = new THREE.Shape(), a = w / 2, b = h / 2;
  s.moveTo(0, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, PI / 2);
  s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, PI / 2, PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, PI, PI * 1.5); return s;
}

/** Un estudio de fotos: cuarto oscuro con paneles de luz grandes, que son los brillos largos que se ven sobre los hilos. */
function estudio(R) {
  const e = new THREE.Scene(), panel = (color, fuerza, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(fuerza), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  e.add(new THREE.Mesh(new THREE.SphereGeometry(30, 24, 12), new THREE.MeshBasicMaterial({ color: 0x39486b, side: THREE.BackSide })));
  panel('#ffffff', 9, 16, 5, 0, 13, 5); panel('#dfe9ff', 5, 4, 16, -14, 2, 6); panel('#b9a8ff', 4, 4, 14, 14, -1, 3); panel('#6fa4ff', 3, 18, 4, 0, -13, 4); panel('#ffffff', 2.5, 7, 3, 5, 4, 15);
  const pm = new THREE.PMREMGenerator(R), t = pm.fromScene(e, .02).texture; pm.dispose(); return t;
}

export function crearHilos(canvas, { foto, quieto = false } = {}) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); let dpr = min(devicePixelRatio, 2);
  R.setClearColor(0, 0); R.toneMapping = THREE.NeutralToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, 4, 70); cam.position.z = LEJOS; escena.environment = estudio(R);
  const sol = new THREE.DirectionalLight(0xffffff, 1.6); sol.castShadow = true; sol.position.set(-5, 10, 13); sol.shadow.mapSize.setScalar(2048); Object.assign(sol.shadow, { bias: -.0008, normalBias: .02, radius: 5 });
  Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 9, bottom: -9, near: 1, far: 50 }); escena.add(sol);

  /* Todas las hebras son una sola malla. La posición de cada punto llega en una textura y el tubo se arma en la placa de video. */
  const dPos = new Float32Array(N * 4), dNor = new Float32Array(N * 4), textura = d => { const t = new THREE.DataTexture(d, L, S, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; };
  const U = { tPos: { value: textura(dPos) }, tNor: { value: textura(dNor) }, uT: { value: 0 }, uClaro: { value: 0 }, uApaga: { value: 0 }, uFondo: { value: new THREE.Color() } };
  const geo = new THREE.BufferGeometry(); { const p = new Float32Array(N * LADOS * 3), ix = []; let k = 0;
    for (let s = 0; s < S; s++) for (let i = 0; i < L; i++) for (let j = 0; j < LADOS; j++) { p[k++] = i; p[k++] = s; p[k++] = j / LADOS * V; }
    for (let s = 0; s < S; s++) for (let i = 0; i < L - 1; i++) for (let j = 0; j < LADOS; j++) { const o = (s * L + i) * LADOS, q = (j + 1) % LADOS; ix.push(o + j, o + q, o + LADOS + j, o + q, o + LADOS + q, o + LADOS + j); }
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(p.length), 3)); geo.setIndex(ix); }
  const TUBO = `ivec2 q = ivec2(int(position.x), int(position.y)); vec4 pr = texelFetch(tPos, q, 0), nc = texelFetch(tNor, q, 0);
    vec3 tg = normalize(texelFetch(tPos, ivec2(min(q.x + 1, ${L - 1}), q.y), 0).xyz - texelFetch(tPos, ivec2(max(q.x - 1, 0), q.y), 0).xyz + vec3(1e-5));
    vec3 fr = normalize(nc.xyz - tg * dot(nc.xyz, tg) + vec3(1e-5)), bi = cross(tg, fr), normalTubo = fr * cos(position.z) + bi * sin(position.z);`;
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .34, metalness: .12, clearcoat: 1, clearcoatRoughness: .16, sheen: .5, sheenRoughness: .4, sheenColor: new THREE.Color(0x9fb8ff) });
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = 'uniform sampler2D tPos, tNor; varying vec4 vH;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', `${TUBO} vec3 objectNormal = normalTubo; vH = vec4(position.x / ${L - 1}., position.y / ${S - 1}., nc.w, pr.z);`).replace('#include <begin_vertex>', 'vec3 transformed = pr.xyz + normalTubo * pr.w;');
    s.fragmentShader = `varying vec4 vH; uniform float uT, uClaro, uApaga; uniform vec3 uFondo;
      vec3 tono(float x) { vec3 a = vec3(.012, .05, .36), b = vec3(.035, .19, .95), c = mix(vec3(.3, .56, 1.), vec3(.16, .42, 1.), uClaro), d = mix(vec3(.86, .92, 1.), vec3(.5, .68, 1.), uClaro), e = vec3(.52, .44, 1.);
        return x < .25 ? mix(a, b, smoothstep(0., .25, x)) : x < .5 ? mix(b, c, smoothstep(.25, .5, x)) : x < .78 ? mix(c, d, smoothstep(.5, .78, x)) : mix(d, e, smoothstep(.78, 1.05, x)); }\n` + s.fragmentShader
      .replace('#include <color_fragment>', 'float cual = clamp(vH.y * .8 + .1 + .24 * sin(vH.x * 6.2832 + uT * .22) + .08 * sin(vH.x * 12.566 - uT * .3 + vH.y * 5.), 0., 1.); diffuseColor.rgb = mix(tono(cual), vec3(.95, .97, 1.) - uClaro * vec3(.8, .55, 0.), clamp(vH.z, 0., 1.) * .7);')
      .replace('#include <dithering_fragment>', 'gl_FragColor.rgb = mix(gl_FragColor.rgb, uFondo, clamp(uApaga * (1. - vH.z * .8) + smoothstep(.5, -5., vH.w) * .45, 0., .9));'); };
  const hilos = new THREE.Mesh(geo, mat); hilos.frustumCulled = false; hilos.castShadow = hilos.receiveShadow = true;
  hilos.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); hilos.customDepthMaterial.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = 'uniform sampler2D tPos, tNor;\n' + s.vertexShader.replace('#include <begin_vertex>', `${TUBO} vec3 transformed = pr.xyz + normalTubo * pr.w;`); };
  escena.add(hilos);

  /* La foto, una placa fina que sigue al cursor */
  const FW = 2.5, FH = 3.05, retrato = new THREE.Group(), forma = rectangulo(FW, FH, .42), uFoto = { uImg: { value: null }, uBrillo: { value: 0 }, uOk: { value: 0 } };
  { const cara = new THREE.ShapeGeometry(forma, 16), p = cara.attributes.position, uv = cara.attributes.uv, m = (1 - FW / FH) / 2;
    for (let i = 0; i < p.count; i++) uv.setXY(i, m + (p.getX(i) / FW + .5) * (1 - 2 * m), p.getY(i) / FH + .5);
    const frente = new THREE.Mesh(cara, new THREE.ShaderMaterial({ uniforms: uFoto, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform sampler2D uImg; uniform float uBrillo, uOk; varying vec2 vU; void main() { float b = smoothstep(.34, 0., abs(vU.x + vU.y * .45 - .72 - uBrillo)); gl_FragColor = vec4(mix(vec3(.12, .16, .23), texture2D(uImg, vU).rgb, uOk) + b * .1, 1.); }' }));
    frente.position.z = .135; const cuerpo = new THREE.Mesh(new THREE.ExtrudeGeometry(rectangulo(FW + .02, FH + .02, .43), { depth: .16, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 3, curveSegments: 16 }), new THREE.MeshPhysicalMaterial({ color: 0xe9eff9, roughness: .3, clearcoat: .6 }));
    cuerpo.position.z = -.07; cuerpo.castShadow = true; retrato.add(cuerpo, frente); escena.add(retrato);
    new THREE.TextureLoader().load(foto, t => { t.anisotropy = 8; uFoto.uImg.value = t; uFoto.uOk.value = 1; }); }

  /* ---------- las formas ---------- */
  let W = 10, H = 10, alto = 800, ancho = 1200, movil = false, T = 0, renglones = null; const lugar = {}, ORDEN = ['cinta', 'nudo', 'ondas', 'fuera', 'ascenso', 'renglon', 'infinito'];
  const APAGA = { cinta: 0, nudo: 0, ondas: .34, fuera: .34, ascenso: .34, renglon: .12, infinito: 0 };   // cuánto se funden con el fondo, para que se lea el texto de encima
  const r = { x: 0, y: 0, sx: 0, sy: 0, sx2: 0, sy2: 0, hay: 0, act: 0 };
  let gx0 = 1, gx1 = 0, gy0 = 1, gy1 = 0, lx = 0, ly = 0, lz = 0, ls = 1;
  const girar = (gx, gy, l) => { gx0 = cos(gx); gx1 = sin(gx); gy0 = cos(gy); gy1 = sin(gy); lx = l.x; ly = l.y; lz = l.z || 0; ls = l.s; };
  /** Escribe el punto i de la hebra s, girado y llevado a su lugar en la pantalla. */
  const poner = (o, s, i, x, y, z, radio, nx, ny, nz) => { const k = (s * L + i) * P, a = x * gy0 + z * gy1, b = z * gy0 - x * gy1, c = nx * gy0 + nz * gy1, d = nz * gy0 - nx * gy1;
    o[k] = a * ls + lx; o[k + 1] = (y * gx0 - b * gx1) * ls + ly; o[k + 2] = (y * gx1 + b * gx0) * ls + lz; o[k + 3] = radio * ls; o[k + 4] = c; o[k + 5] = ny * gx0 - d * gx1; o[k + 6] = ny * gx1 + d * gx0; };
  const grosor = w => tope(w / S * 1.02, .026, .07), lado = s => s / (S - 1) * 2 - 1;
  /** Una cinta de hebras a lo largo de una curva cerrada: el haz se tuerce, se abre y se junta. */
  const banda = (o, curva, ancha, torsion) => { const a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0];
    for (let i = 0; i < L; i++) { const f = i / (L - 1) * V; curva(f, c); curva(f - .01, a); curva(f + .01, b); let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2], m = 1 / Math.hypot(tx, ty, tz); tx *= m; ty *= m; tz *= m;
      let nx = c[3], ny = c[4], nz = c[5]; m = nx * tx + ny * ty + nz * tz; nx -= m * tx; ny -= m * ty; nz -= m * tz; m = 1 / (Math.hypot(nx, ny, nz) || 1); nx *= m; ny *= m; nz *= m;
      const bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx, g = torsion(f), cg = cos(g), sg = sin(g), ux = bx * cg + nx * sg, uy = by * cg + ny * sg, uz = bz * cg + nz * sg, vx = nx * cg - bx * sg, vy = ny * cg - by * sg, vz = nz * cg - bz * sg, w = ancha(f), ra = grosor(w);
      for (let s = 0; s < S; s++) { const q = lado(s), d = q * w, h = w * (.3 * q * q + .13 * sin(f * 3 + q * 4 + T * .5)); poner(o, s, i, c[0] + ux * d + vx * h, c[1] + uy * d + vy * h, c[2] + uz * d + vz * h, ra, vx, vy, vz); } } };
  const onda = (x, f) => .1 * sin(x * .52 + T * .55 + f * 1.4) + .05 * sin(x * 1.07 - T * .42 + f * 2.1);   // el vaivén de los renglones; lo comparten los hilos y las palabras
  const mar = (o, l, sube) => { girar(r.sy * .03, r.sx * .05, l);
    for (let i = 0; i < L; i++) { const k = (i / (L - 1) - .5) * 3, x = k * W * .5 / ls, abre = .22 + .95 * (.5 + .5 * sin(k * 2.3 + .9 + T * .14)), alza = sube * suave(tope((k + .3) / 1.5));
      for (let s = 0; s < S; s++) { const q = lado(s); poner(o, s, i, x, .5 * sin(k * 3 + T * .33) + .28 * sin(k * 5.2 - T * .24 + q * .9) + q * abre + alza, q * 1.5 * cos(k * 1.9 + T * .18), .028 + .02 * abre, 0, .25, 1); } } };
  const FORMAS = {
    cinta(o) { girar(-.4 + r.sy * .14 + .05 * sin(T * .31), .4 + r.sx * .24 + .09 * sin(T * .23), lugar.cinta);
      banda(o, (f, c) => { const R0 = 3.4 + .14 * sin(f * 3 + T * .3); c[0] = cos(f) * R0; c[1] = sin(f) * R0; c[2] = .75 * sin(2 * f + .3 * sin(T * .21)); c[3] = cos(f); c[4] = sin(f); c[5] = 0; }, f => .56 + .3 * sin(f * 2 + T * .28 + 1), f => f + .75 * sin(f - T * .2) + .3 * sin(T * .17)); },
    nudo(o) { girar(.3 + r.sy * .2 + .08 * sin(T * .3), T * .16 + r.sx * .4, lugar.nudo);
      banda(o, (f, c) => { const a = 2 * f, b = 3 * f, t = 1.02, q = 1.95 + t * cos(b); c[0] = q * cos(a); c[1] = q * sin(a); c[2] = t * 1.05 * sin(b); c[3] = cos(b) * cos(a); c[4] = cos(b) * sin(a); c[5] = sin(b); }, f => .4 + .1 * sin(f * 3 + T * .4), f => .35 * sin(f + T * .3)); },
    ondas(o) { mar(o, lugar.ondas, 0); }, ascenso(o) { mar(o, lugar.ascenso, .8); }, fuera(o) { mar(o, lugar.fuera, 0); },
    renglon(o) { girar(0, 0, { x: 0, y: 0, s: 1 });
      for (let s = 0; s < S; s++) { const f = fila(s), y = H / 2 - (renglones ? renglones[f] : alto * (.35 + f * .13)) / alto * H, j = s * 2.4;
        for (let i = 0; i < L; i++) { const x = (i / (L - 1) - .5) * W * 1.2, a = x * .9 + j + T * .5; poner(o, s, i, x, y + onda(x, f) + .05 * cos(a), .06 * sin(a), .017, 0, 0, 1); } } },
    infinito(o) { girar(-.25 + r.sy * .22, -.3 + r.sx * .34 + .12 * sin(T * .3), lugar.infinito);
      banda(o, (f, c) => { const e = f + .4; c[0] = 2.75 * sin(e); c[1] = 1.5 * sin(2 * e); c[2] = .75 * cos(e); c[3] = 0; c[4] = 0; c[5] = 1; }, f => .5 + .16 * sin(f * 2 + T * .35), f => .9 * sin(f + T * .22)); }
  };

  /* ---------- dibujo ---------- */
  const A = new Float32Array(N * P), B = new Float32Array(N * P), D = new Float32Array(N * 3), Q = new Float32Array(N * 3), E = new Float32Array(N), NOCHE = new THREE.Color(), DIA = new THREE.Color(), PIE = new THREE.Color(), srgb = (c, h) => c.setStyle(h, THREE.LinearSRGBColorSpace);
  srgb(NOCHE, '#23282f'); srgb(DIA, '#d3d1cd'); srgb(PIE, '#0a0f18');
  let entrada = quieto ? 1 : 0, reloj = 0, golpes = [], hundido = 0, oscuro = 1, oA = null, limpio = false;
  /** De una forma a la otra: las hebras salen de a una y viajan haciendo una curva. */
  function mezclar(p) {
    for (let s = 0; s < S; s++) for (let i = 0; i < L; i++) { const u = i / (L - 1), q = suave(tope(p * 1.55 - .3 * s / S - .25 * u)); if (!q) continue; const k = (s * L + i) * P, v = sin(q * PI);
      for (let j = 0; j < P; j++) A[k + j] += (B[k + j] - A[k + j]) * q;
      A[k + 1] += v * .55 * sin(u * 7 + s * .22); A[k + 2] += v * 1.3 * cos(u * 5 + s * .3); }
  }
  function escribir(dt) {
    const mx = r.sx2 * W / 2, my = -r.sy2 * H / 2, h = min(dt, .033); golpes = golpes.filter(o => T - o.t < 1.7);
    for (let n = 0; n < N; n++) { const k = n * P, m = n * 3, w = n * 4, i = n % L, s = n / L | 0;
      if (!quieto) { const prof = LEJOS / (LEJOS - A[k + 2]), dx = A[k] * prof - mx, dy = A[k + 1] * prof - my, d2 = dx * dx + dy * dy, e = r.act * exp(-d2 / 1.5), d = Math.sqrt(d2) + .3; let fx = dx / d * e * .8, fy = dy / d * e * .8, fz = e * .7;
        for (const o of golpes) { const v = T - o.t, gx = A[k] * prof - o.x, gy = A[k + 1] * prof - o.y, g = Math.hypot(gx, gy) + .3, z = (g - v * 8) / .8, f = exp(-z * z) * (1 - v / 1.7) * .8; fx += gx / g * f; fy += gy / g * f; fz += f; }
        /* un resorte por punto: sigue al cursor y, al soltarse, queda vibrando */
        Q[m] += ((fx - D[m]) * 85 - Q[m] * 6) * h; Q[m + 1] += ((fy - D[m + 1]) * 85 - Q[m + 1] * 6) * h; Q[m + 2] += ((fz - D[m + 2]) * 85 - Q[m + 2] * 6) * h; D[m] += Q[m] * h; D[m + 1] += Q[m + 1] * h; D[m + 2] += Q[m + 2] * h; E[n] += (e - E[n]) * (1 - exp(-dt * (e > E[n] ? 9 : 2.2))); }
      const nace = entrada < 1 ? suave(tope((entrada * 1.95 - i / L - .5 * abs(lado(s))) / .4)) : 1;
      dPos[w] = A[k] + D[m]; dPos[w + 1] = A[k + 1] + D[m + 1]; dPos[w + 2] = A[k + 2] + D[m + 2]; dPos[w + 3] = A[k + 3] * nace; dNor[w] = A[k + 4]; dNor[w + 1] = A[k + 5]; dNor[w + 2] = A[k + 6]; dNor[w + 3] = E[n]; }
    U.tPos.value.needsUpdate = U.tNor.value.needsUpdate = true;
  }

  return {
    medir() {
      ancho = canvas.clientWidth; alto = canvas.clientHeight; movil = ancho < 861; R.setPixelRatio(movil ? min(dpr, 1.75) : dpr); R.setSize(ancho, alto, false); cam.aspect = ancho / alto; cam.updateProjectionMatrix();
      H = 2 * LEJOS * Math.tan(FOV * PI / 360); W = H * ancho / alto; const c = tope(W / 18.5, .6, 1.12);
      lugar.cinta = movil ? { x: 0, y: H * .2, s: min(W / 9.2, .6) } : { x: W * .235, y: H * .01, s: c };
      lugar.nudo = movil ? { x: 0, y: -H * .27, s: min(W / 8, .56) } : { x: W * .29, y: 0, s: c * .92 };
      lugar.ondas = { x: 0, y: -H * .42, z: -1, s: 1 }; lugar.ascenso = { ...lugar.ondas }; lugar.fuera = { ...lugar.ondas, y: -H * .85 };
      lugar.infinito = movil ? { x: 0, y: H * .06, s: min(W / 7.6, .6) } : { x: W * .275, y: H * .07, s: c * .98 };
    },
    /** El cursor, de -1 a 1; null si no está sobre la página. */
    raton(x, y) { if (x === null) { r.hay = 0; return; } if (!r.hay && r.act < .05) { r.sx2 = x; r.sy2 = y; } r.x = x; r.y = y; r.hay = 1; },
    onda(x, y) { if (!quieto) golpes.push({ x: x * W / 2, y: -y * H / 2, t: T }); },
    noche(v) { if (oA === null) oscuro = +v; oA = +v; },
    aliviar() { if (dpr > 1) { dpr = max(1, dpr - .5); this.medir(); } else if (sol.castShadow) sol.castShadow = false; },
    /** Cuánto se mueve el renglón f a la altura x de la pantalla, en píxeles, para que las palabras vayan con él. */
    altura(f, x) { const mundo = (x / ancho - .5) * W, i = tope(Math.round((mundo / (W * 1.2) + .5) * (L - 1)), 0, L - 1), n = Math.ceil(f * S / FILAS) * L + i; return -(onda(mundo, f) + D[n * 3 + 1]) / H * alto; },
    /** pos: en qué sección está la página, de 0 a 6 con decimales entre una y otra. baja: cuánto se corrió la portada, en pantallas.
        hundir: baja las ondas para dejar lugar al texto. filas: la altura en pantalla de cada renglón de Aptitudes.
        pies: cuánto le falta al pie de Experiencia y de Educación para entrar, en pantallas; las ondas suben con él y no tapan el texto. */
    cuadro(dt, pos, baja, hundir = false, filas = null, pies = [0, 0]) {
      const orden = movil ? ORDEN.map(f => ['ondas', 'ascenso', 'renglon'].includes(f) ? 'fuera' : f) : ORDEN, i = min(ORDEN.length - 1, Math.floor(pos)), f = quieto ? +(pos - i > .5) : tope((pos - i - .1) / .8), de = orden[i], a = orden[min(ORDEN.length - 1, i + 1)];
      if (!quieto) T += dt; renglones = filas; const s = w => quieto ? 1 : 1 - exp(-dt * w); { const ya = performance.now(); if (reloj) entrada = min(1, entrada + min(.2, (ya - reloj) / 1000) / 2.4); reloj = ya; }
      r.sx += (r.x - r.sx) * s(2.6); r.sy += (r.y - r.sy) * s(2.6); r.sx2 += (r.x - r.sx2) * s(14); r.sy2 += (r.y - r.sy2) * s(14); r.act += ((quieto ? 0 : r.hay) - r.act) * s(5); oscuro += ((oA ?? 1) - oscuro) * s(5); hundido += (hundir - hundido) * s(4); lugar.ondas.y = -H * (.42 + .3 * hundido + pies[0]); lugar.ascenso.y = -H * (.42 + pies[1]);
      if (de === 'fuera' && (f <= 0 || a === 'fuera') || a === 'fuera' && f >= 1) { if (!limpio) { R.clear(); limpio = true; } return; } limpio = false;
      if (f >= 1) FORMAS[a](A); else { FORMAS[de](A); if (f > 0) { FORMAS[a](B); mezclar(f); } }
      escribir(dt);
      const pie = tope(pos - 5); U.uT.value = T; U.uClaro.value = (1 - oscuro) * (1 - pie); U.uApaga.value = APAGA[de] + (APAGA[a] - APAGA[de]) * f; U.uFondo.value.copy(DIA).lerp(NOCHE, oscuro).lerp(PIE, pie); escena.environmentIntensity = 1.05 - .3 * oscuro;
      retrato.visible = baja < 1.1; if (retrato.visible) { const l = lugar.cinta, e = 1 - (1 - entrada) ** 3; retrato.position.set(l.x, l.y + baja * H + .05 * sin(T * .8), .2); retrato.scale.setScalar(l.s * (.7 + .3 * e)); retrato.rotation.set(r.sy * .24 + (1 - e) * .3, r.sx * .38 - .1 - (1 - e) * 1.2, 0); uFoto.uBrillo.value = r.sx * .5; }
      R.render(escena, cam);
    }
  };
}
