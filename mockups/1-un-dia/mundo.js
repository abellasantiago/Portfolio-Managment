/* Un día: Chaná I sobre el agua. El scroll mueve la cámara y la hora. */
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { crearChana, ORDEN } from '../comun/chana.js';
import { APTITUDES } from '../comun/contenido.js';
import { $, $$, clamp, lerp, suave, quieto, chico, raiz, puntero, lectura, marcar, bucle, listo, fallo, SECCIONES } from '../comun/nucleo.js';

const C = h => new THREE.Color(h), rad = THREE.MathUtils.degToRad;
/* Una hora por sección. luz: de dónde viene (azimut, altura); brillo: dónde se ve el sol en el cielo */
const HORAS = [
  { cenit: '#43669f', medio: '#c79fb4', horizonte: '#ffd3ae', sol: '#ffc9a0', fuerza: 2.1, luz: [-48, 24], brillo: [200, 3], halo: '#ffb37a', cielo: .75, noche: .85, estrellas: 0, tono: 'claro' },
  { cenit: '#4b8dcb', medio: '#a9cde4', horizonte: '#f3e8dc', sol: '#fff0d8', fuerza: 3.1, luz: [-38, 38], brillo: [235, 20], halo: '#fff3d6', cielo: 1, noche: 0, estrellas: 0, tono: 'claro' },
  { cenit: '#2f7dc6', medio: '#8cc0e4', horizonte: '#dcedf4', sol: '#fffaf0', fuerza: 3.5, luz: [18, 58], brillo: [300, 60], halo: '#ffffff', cielo: 1.05, noche: 0, estrellas: 0, tono: 'claro' },
  { cenit: '#6d93ba', medio: '#f1c08d', horizonte: '#ffdca6', sol: '#ffc37d', fuerza: 3.3, luz: [52, 20], brillo: [150, 9], halo: '#fff0b8', cielo: .8, noche: .15, estrellas: 0, tono: 'claro' },
  { cenit: '#35306b', medio: '#b34f74', horizonte: '#ff9152', sol: '#ff9c66', fuerza: 1.9, luz: [66, 11], brillo: [158, 1.5], halo: '#ffc07a', cielo: .55, noche: .8, estrellas: .1, tono: 'oscuro' },
  { cenit: '#0c1640', medio: '#2b3a7c', horizonte: '#7a5f98', sol: '#8fa4ff', fuerza: .7, luz: [-40, 45], brillo: [158, -6], halo: '#c77a8a', cielo: .4, noche: 1, estrellas: .7, tono: 'oscuro' },
  { cenit: '#04081a', medio: '#0b1536', horizonte: '#22336a', sol: '#9db4ff', fuerza: .5, luz: [-30, 50], brillo: [158, -12], halo: '#22336a', cielo: .28, noche: 1, estrellas: 1, tono: 'oscuro' }
].map(h => ({ ...h, cenit: C(h.cenit), medio: C(h.medio), horizonte: C(h.horizonte), sol: C(h.sol), halo: C(h.halo) }));
/* Cámara por sección, en coordenadas del edificio. x: cuánto se corre el edificio para dejar lugar al texto */
const VISTAS = [
  { az: 14, alto: 4.2, dist: 76, mira: 11.5, fov: 33, x: 0, y: 0 }, { az: 46, alto: 9, dist: 58, mira: 6, fov: 32, x: .26, y: 0 },
  { az: -34, alto: 21, dist: 58, mira: 5, fov: 32, x: -.27, y: 0 }, { az: 8, alto: 2.4, dist: 40, mira: 9, fov: 40, x: 0, y: 0 },
  { az: 58, alto: 4, dist: 60, mira: 8, fov: 32, x: .26, y: 0 }, { az: 38, alto: 24, dist: 84, mira: 14.5, fov: 34, x: -.13, y: 0 },
  { az: 6, alto: 3.4, dist: 92, mira: 15, fov: 34, x: 0, y: 0 }
];

async function crear() {
  const canvas = $('.mundo'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 1, 900);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const chana = await crearChana({ avance: v => { $('.carga p').textContent = `Amanece en Montevideo, ${Math.round(v * 100)} %`; } }); scene.add(chana.grupo);

  const u = { cenit: { value: C(0) }, medio: { value: C(0) }, horizonte: { value: C(0) }, halo: { value: C(0) }, dirSol: { value: new THREE.Vector3() }, estrellas: { value: 0 }, t: { value: 0 } };
  const RUIDO = `float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(600, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u,
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position.z = gl_Position.w * .99999; }',
    fragmentShader: `varying vec3 d; uniform vec3 cenit, medio, horizonte, halo, dirSol; uniform float estrellas, t; ${RUIDO}
      void main(){ vec3 r = normalize(d); float h = max(r.y, 0.);
        vec3 c = mix(horizonte, medio, smoothstep(0., .2, h)); c = mix(c, cenit, smoothstep(.12, .62, h));
        float s = max(dot(r, dirSol), 0.); c += halo * (pow(s, 9.) * .28 + pow(s, 90.) * .4 + smoothstep(.99965, .9998, s) * 1.2) * smoothstep(-.12, .02, dirSol.y);
        vec2 q = r.xz / (r.y + .22); float n = fbm(q * vec2(.9, 2.6) + vec2(t * .008, 0.)); float nube = smoothstep(.52, .86, n) * smoothstep(.02, .2, h);
        c = mix(c, mix(horizonte, halo, .5) * 1.06, nube * .5 * (1. - estrellas * .85));
        vec2 e = r.xz / (r.y + .5) * 130.; float p = h2(floor(e)); vec2 g = fract(e) - .5; c += estrellas * step(.988, p) * smoothstep(.22, .0, length(g)) * (.4 + .6 * h2(floor(e) + 3.)) * smoothstep(.04, .3, h);
        c += (h2(gl_FragCoord.xy) - .5) / 255.; gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` })); scene.add(cielo);

  /* Agua: el reflejo real de la escena, con ondas */
  const agua = new Reflector(new THREE.PlaneGeometry(1200, 1200), { textureWidth: chico ? 640 : 1024, textureHeight: chico ? 640 : 1024, clipBias: .002, multisample: 2, shader: {
    name: 'agua', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, horizonte: { value: C(0) }, cenit: { value: C(0) }, t: { value: 0 }, ojo: { value: new THREE.Vector3() } },
    vertexShader: 'uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 w; void main(){ vUv = textureMatrix * vec4(position, 1.); w = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec3 horizonte, cenit, ojo; uniform float t; varying vec4 vUv; varying vec3 w; ${RUIDO}
      void main(){ float d = distance(w, ojo); vec2 p = w.xz * vec2(.16, .5);
        float a = fbm(p + vec2(t * .10, t * .16)) - .48, b = fbm(p * 2.7 - vec2(t * .2, t * .07)) - .48; float cerca = 1. / (1. + d * .012);
        vec2 uv = vUv.xy / vUv.w + vec2(a * .012 + b * .008, a * .055 + b * .03) * cerca; vec3 r = texture2D(tDiffuse, uv).rgb;
        vec3 v = normalize(ojo - w); float f = mix(.42, 1., pow(1. - max(v.y, 0.), 4.)); vec3 fondo = cenit * .32;
        vec3 c = mix(fondo, r, f) + horizonte * max(b, 0.) * .10 * cerca; c = mix(c, horizonte, smoothstep(170., 460., d));
        gl_FragColor = vec4(c + (h2(gl_FragCoord.xy) - .5) / 255., 1.);
        #include <colorspace_fragment>
      }` } });
  agua.rotation.x = -Math.PI / 2; agua.position.y = -.62; scene.add(agua); const ua = agua.material.uniforms;
  /* La cámara del reflejo ve la escena espejada: el corrimiento lateral del encuadre también tiene que espejarse */
  const reflejar = agua.onBeforeRender; agua.onBeforeRender = (r, s, c) => { const e = c.projectionMatrix.elements; e[8] *= -1; reflejar.call(agua, r, s, c); e[8] *= -1; };
  const base = new THREE.Mesh(new THREE.BoxGeometry(36, .48, 26), new THREE.MeshStandardMaterial({ color: 0xc9c4ba, roughness: .85, envMapIntensity: .5 })); base.position.y = -.35;   // apoya apenas sobre el agua: si la cruza, el reflejo se corta mal
  base.receiveShadow = true; scene.add(base);

  const sol = new THREE.DirectionalLight(0xffffff, 3); sol.castShadow = true; sol.shadow.mapSize.setScalar(chico ? 2048 : 3072); sol.shadow.bias = -.0004; sol.shadow.normalBias = .04; sol.shadow.radius = 3; Object.assign(sol.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 10, far: 140 });
  const hemi = new THREE.HemisphereLight(0xffffff, 0x9a8f88, .6); scene.add(sol, hemi);

  /* El nombre, de pie en el horizonte: el edificio le pasa por delante y el agua lo repite */
  await document.fonts.load('600 200px "Host Grotesk"'); let nombre = null, dosLineas = null;
  function ponerNombre(dos) {
    if (dos === dosLineas) return; dosLineas = dos; if (nombre) { scene.remove(nombre); nombre.material.map.dispose(); }
    const c = document.createElement('canvas'); c.width = 4096; c.height = dos ? 3300 : 860; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const lineas = dos ? ['Santiago', 'Abella'] : ['Santiago Abella']; let px = 700; x.letterSpacing = `${-px * .045}px`; x.font = `600 ${px}px "Host Grotesk"`; px *= 4000 / Math.max(...lineas.map(l => x.measureText(l).width)); x.letterSpacing = `${-px * .045}px`; x.font = `600 ${px}px "Host Grotesk"`;
    lineas.forEach((l, i) => x.fillText(l, 2048, c.height - px * .24 - (lineas.length - 1 - i) * px * .95));
    const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8; const an = dos ? 34 : 66;
    nombre = new THREE.Mesh(new THREE.PlaneGeometry(an, an * c.height / c.width), new THREE.MeshBasicMaterial({ map: m, transparent: true, depthWrite: false, toneMapped: false, fog: false })); nombre.renderOrder = -1; scene.add(nombre);
  }

  /* Aptitudes: un área por nivel, de abajo hacia arriba */
  const caja = $('[data-niveles]'), niveles = APTITUDES.map((a, i) => { const d = document.createElement('div'); d.className = 'nivel'; d.innerHTML = `<button type="button">${a.area}</button><ul>${a.items.map(t => `<li>${t}</li>`).join('')}</ul>`; caja.append(d); $('button', d).onclick = () => { const s = $('#aptitudes'); scrollTo({ top: s.offsetTop + (s.offsetHeight - innerHeight) * (i + .5) / 5 }); }; return d; });
  const apt = $('#aptitudes'), leer = lectura(), ids = ['inicio', ...SECCIONES.map(s => s[0])]; let W = 1, H = 1, firmaSol = '', abre = 0, activa = -1; const v3 = new THREE.Vector3();
  const medir = () => { W = document.documentElement.clientWidth; H = canvas.clientHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, chico ? 1.3 : 1.45)); renderer.setSize(W, H, false); ponerNombre(W / H < .85); }; medir(); addEventListener('resize', medir);

  const cuadro = (dt, t) => {
    const l = leer(dt), enApt = l.i === 5, k = q => 1 - Math.exp(-dt * q);
    /* cada sección se queda quieta casi todo su tramo; el viaje ocurre al final */
    const f = l.i === 6 ? 0 : suave((l.f - .42) / .58), i = l.i, j = Math.min(6, i + 1), A = HORAS[i], B = HORAS[j], n = (a, b) => lerp(a, b, f);
    u.cenit.value.copy(A.cenit).lerp(B.cenit, f); u.medio.value.copy(A.medio).lerp(B.medio, f); u.horizonte.value.copy(A.horizonte).lerp(B.horizonte, f); u.halo.value.copy(A.halo).lerp(B.halo, f); u.estrellas.value = n(A.estrellas, B.estrellas); u.t.value = t;
    const br = n(A.brillo[0], B.brillo[0]), ba = n(A.brillo[1], B.brillo[1]); u.dirSol.value.setFromSphericalCoords(1, rad(90 - ba), rad(br));
    ua.horizonte.value.copy(u.horizonte.value); ua.cenit.value.copy(u.cenit.value); ua.t.value = quieto() ? 0 : t;
    sol.color.copy(A.sol).lerp(B.sol, f); sol.intensity = n(A.fuerza, B.fuerza); const az = n(A.luz[0], B.luz[0]), al = n(A.luz[1], B.luz[1]); sol.position.setFromSphericalCoords(70, rad(90 - al), rad(az));
    hemi.color.copy(u.medio.value).lerp(C('#fff'), .3); hemi.groundColor.copy(u.horizonte.value).multiplyScalar(.6); hemi.intensity = n(A.cielo, B.cielo) * .9; scene.environmentIntensity = n(A.cielo, B.cielo) * .55;
    const noche = n(A.noche, B.noche); renderer.toneMappingExposure = lerp(.95, 1.05, noche);
    raiz.dataset.tono = (f > .5 ? B : A).tono; marcar(ids[f > .6 ? j : i] === 'inicio' ? '' : ids[f > .6 ? j : i]);

    /* Aptitudes: el edificio se separa en niveles y se enciende el que toca */
    const r = apt.getBoundingClientRect(), pa = clamp(-r.top / (r.height - H)), dentro = r.top < H * .35 && r.bottom > H * .9; abre += ((dentro ? 1 : 0) - abre) * k(quieto() ? 99 : 3.4); if (abre < .001) abre = 0;
    const act = dentro ? Math.min(4, Math.floor(pa * 5)) : -1; if (act !== activa) { activa = act; niveles.forEach((e, q) => e.classList.toggle('activa', q === act)); }
    ORDEN.forEach((id, q) => { const y = abre * q * 4.6; if (Math.abs(chana.pisos[id].position.y - y) > .002) { chana.pisos[id].position.y = y; firmaSol = ''; } const b = act < 0 ? 1 : q === act ? 1.7 : .16; chana.brillo[id].value += (b - chana.brillo[id].value) * k(6); });
    chana.noche(noche, 2.6);
    const fs = [az, al].map(v => v.toFixed(2)).join(); if (fs !== firmaSol) { firmaSol = fs; renderer.shadowMap.needsUpdate = true; }

    const V = VISTAS[i], Z = VISTAS[j], alta = W / H < .85, giro = V.az === Z.az ? V.az : n(V.az, Z.az), ancho = v => alta ? 1.45 : Math.max(1, (Math.abs(v.x) > .2 ? 2.1 : 1.5) / (W / H)), dist = n(V.dist * ancho(V), Z.dist * ancho(Z));
    const deriva = l.i === 6 ? 0 : (l.f - .5) * 7 * (1 - f);   // mientras se lee, la cámara deriva apenas
    camera.position.setFromSphericalCoords(dist, rad(90), rad(giro + deriva * .6 + puntero.sx * 5)); camera.position.y = Math.max(.9, n(V.alto, Z.alto) - puntero.sy * 1.6);
    camera.fov = n(V.fov, Z.fov); camera.aspect = W / H; camera.lookAt(0, n(V.mira, Z.mira) + abre * 2, 0); const cx = alta ? 0 : n(V.x, Z.x), cy = alta ? (i || f > .5 ? -.16 : 0) : 0; camera.setViewOffset(W, H, -cx * W, -cy * H, W, H); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    ua.ojo.value.copy(camera.position);

    const vn = i === 0 ? 1 - suave(l.f * 1.7) : 0; nombre.visible = vn > .001; if (nombre.visible) { const h = nombre.geometry.parameters.height; nombre.material.opacity = vn; nombre.rotation.y = rad(giro); nombre.position.set(-Math.sin(rad(giro)) * 17, (dosLineas ? 14.5 : 13.2) + h / 2, -Math.cos(rad(giro)) * 17); }
    if (abre > .01) niveles.forEach((e, q) => { let mx = -9, my = 0; for (const [px, pz] of [[15, -10], [15, 8], [-15, -10], [-15, 8]]) { v3.set(px, q * 2.75 + 2.2 + abre * q * 4.6, pz).project(camera); if (v3.x > mx) { mx = v3.x; my = v3.y; } } v3.x = mx + .02; v3.y = my; e.style.opacity = suave(abre * 1.6 - .5); e.style.transform = `translate(${((v3.x * .5 + .5) * W - caja.getBoundingClientRect().left).toFixed(1)}px, ${((-v3.y * .5 + .5) * H).toFixed(1)}px) translateY(-50%)`; });
    else niveles.forEach(e => { e.style.opacity = 0; });
    renderer.render(scene, camera);
  };
  cuadro(.016, 0); await renderer.compileAsync(scene, camera); bucle(cuadro); requestAnimationFrame(listo);
}
crear().catch(fallo);
