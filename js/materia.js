/* Materia de la sala: hormigón, letras en volumen, pintura sobre el muro y un olivo. */
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { lerp } from './nucleo.js';

export const azar = semilla => { let s = semilla * 9301 + 7; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
export const RUIDO = `float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;

/* En los materiales, el mismo ruido sale de una textura chica: cuesta mucho menos por punto */
const tRuido = { value: null }, RUIDO_T = RUIDO.replace(/float n2\(vec2 p\)\{.*?\}/, 'uniform sampler2D tRuido; float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(tRuido,(i+f+.5)/128.).r;}');
{ const r = azar(77), d = new Uint8Array(128 * 128 * 4); for (let i = 0; i < d.length; i++) d[i] = r() * 255; const t = new THREE.DataTexture(d, 128, 128); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; tRuido.value = t; }

/* La luz de cielo entra por los lucernarios, el patio y el final: lejos de ellos el hormigón se oscurece */
const AMBIENTE = `float luzDe(vec3 w){ float s = 0.; s += exp(-pow((w.z - 2.3) / 3.4, 2.)); s += exp(-pow((w.z + 12.7) / 3.4, 2.)); s += exp(-pow((w.z + 28.7) / 3.4, 2.)); s += exp(-pow((w.z + 62.7) / 3.4, 2.)); s += exp(-pow((w.z + 78.7) / 3.4, 2.));
  s += smoothstep(-32.5, -38., w.z) * smoothstep(-56., -50.5, w.z) * 1.25; s += smoothstep(-86., -98., w.z) * .9; s += smoothstep(6., 12., w.z) * .5; return .4 + .72 * min(s, 1.3) * mix(.8, 1.08, clamp(w.y / 6.4, 0., 1.)); }`;
export const MADERA = `vec2 vq = vec2(wP.x * .55 + wP.z * 3.1, wP.y * 9. + wP.z * 11.); float vt = fbm(vq + n2(vq * vec2(1.3, .3)) * .8), va = (wP.y + wP.z) * 95., vf = 1. - smoothstep(.35, 1.1, fwidth(va));
  diffuseColor.rgb *= mix(vec3(.60, .56, .52), vec3(1.24, 1.22, 1.18), smoothstep(.18, .78, vt)); diffuseColor.rgb *= 1. + ((n2(vec2(wP.x * 2.1, va)) - .5) * .34 + (n2(vec2(wP.x * 7., va * 2.3)) - .5) * .18) * vf;`;
export function ambientar(m, { hormigon = false, panel = true, extraV = '', extraF = '', color = '', uniforms = {}, clave = '' } = {}) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniforms, { tRuido });
    s.vertexShader = 'varying vec3 wP, wN;\n' + s.vertexShader.replace('#include <project_vertex>', `${extraV}\n#include <project_vertex>
      vec4 wq = vec4(transformed, 1.); vec3 wn = objectNormal;
      #ifdef USE_INSTANCING
      wq = instanceMatrix * wq; wn = mat3(instanceMatrix) * wn;
      #endif
      wP = (modelMatrix * wq).xyz; wN = mat3(modelMatrix) * wn;`);
    s.fragmentShader = `varying vec3 wP, wN;\n${RUIDO_T}\n${AMBIENTE}\n${extraF}\n` + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n${hormigon ? `
      vec3 an = abs(normalize(wN)); vec2 pc = an.x > .5 ? wP.zy : an.y > .5 ? wP.xz : wP.xy; float ph = ${panel ? 'h2(floor(pc / vec2(2.4, 1.2) + .001) + an.xy * 17.)' : '.5'};
      diffuseColor.rgb *= (.955 + .09 * ph) * mix(.86, 1.1, fbm(pc * .42 + 4.)) * mix(.965, 1.03, n2(pc * vec2(5., 7.)));
      if (an.y < .5) { float ch = n2(vec2(pc.x * 3.2, pc.y * .22)) * n2(vec2(pc.x * 9., 3.)); diffuseColor.rgb *= 1. - .2 * smoothstep(.34, .8, ch) * smoothstep(1.2, 6., wP.y); }
      diffuseColor.rgb *= mix(vec3(1.), vec3(1.012, .998, .98), ph);` : ''}\n${color}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${hormigon ? 'if (abs(wP.x) > 6.9 && abs(wP.x) < 7.12 && abs(wN.x) > .5) totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .62, .3) * (exp(-wP.y * 1.15) * .5 + exp(-wP.y * 5.) * .9);' : ''}`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n float lz = luzDe(wP); reflectedLight.indirectDiffuse *= lz; reflectedLight.indirectSpecular *= lz;');
  };
  if (m.alphaMap) { const antes = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { antes(s, r); s.fragmentShader = s.fragmentShader.replace('#include <alphamap_fragment>', 'diffuseColor.a *= texture2D(alphaMap, vAlphaMapUv, -.7).r;'); }; }
  m.customProgramCacheKey = () => `sala-${hormigon}-${panel}-${clave}`; return m;
}

/* Hormigón de 2,4 × 2,4 m dibujado en la placa de video: nubes de cemento, arena, poros, juntas y perforaciones.
   Devuelve el color y el relieve, los dos a 2048 puntos (1,2 mm por punto) */
export function texturaHormigon(renderer, semilla = 1, { perforado = true, juntas = true, fuerza = 1, lado = 2048 } = {}) {
  const cuerpo = `varying vec2 u; uniform float semilla, fuerza;
    float H(vec2 i, float p, float s){ i = mod(i, p); vec3 q = fract(vec3(i.xyx) * .1031 + s * .1373 + semilla * .0719); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float N(vec2 x, float p, float s){ x *= p; vec2 i = floor(x), f = fract(x); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(H(i, p, s), H(i + vec2(1, 0), p, s), f.x), mix(H(i + vec2(0, 1), p, s), H(i + vec2(1, 1), p, s), f.x), f.y); }
    float F(vec2 x, float p, float s){ float a = .5, v = 0.; for (int i = 0; i < 6; i++) { v += a * N(x, p, s + float(i)); p *= 2.; a *= .5; } return v / .984; }
    float hoyos(vec2 x, float p, float cuantos, float r0, float r1, float s){ vec2 q = x * p, i = floor(q); float d = 0.; for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) { vec2 c = i + vec2(a, b); float k = H(c, p, s); if (k > cuantos) continue; float r = mix(r0, r1, pow(H(c, p, s + 3.), 3.)); vec2 e = (q - c - vec2(H(c, p, s + 1.), H(c, p, s + 2.))) * vec2(1., mix(1., 1.5, k / cuantos)); d = max(d, 1. - smoothstep(r * .5, r, length(e))); } return d; }
    float poros(vec2 x){ return max(hoyos(x, 40., .3, .035, .13, 11.), hoyos(x, 150., .14, .12, .3, 17.) * .7); }
    float junta(vec2 x){ ${juntas ? 'vec2 d = abs(fract(x * vec2(1., 2.) + .5) - .5) / vec2(1., 2.); return 1. - smoothstep(.0007, .0017, min(d.x, d.y));' : 'return 0.;'} }
    float perno(vec2 x){ ${perforado ? 'vec2 d = vec2(abs(abs(x.x - .5) - .36), abs(abs(x.y - .5) - .25)); return length(d);' : 'return 1.;'} }
    float alto(vec2 x){ float r = perno(x); return N(x, 34., 3.) * .5 + N(x, 170., 5.) * .16 + N(x, 512., 7.) * .1 + N(x, 1024., 9.) * .07 - poros(x) * 1.5 - junta(x) * 2.2 - (1. - smoothstep(.0085, .0112, r)) * 5. - (1. - smoothstep(.0, .0085, r)) * 3.; }`;
  const color = `${cuerpo} void main(){ vec2 w = u + (vec2(F(u, 5., 30.), F(u, 5., 40.)) - .5) * .11; float r = perno(u);
      float t = 1. + ((F(w, 4., 50.) - .5) * .34 + (F(w, 14., 60.) - .5) * .26 + smoothstep(.56, .74, F(w, 7., 70.)) * .07) * fuerza + (N(u, 256., 80.) - .5) * .05 + (N(u, 640., 81.) - .5) * .06 + (N(u, 1024., 82.) - .5) * .05;
      t *= 1. - poros(u) * .5; t *= 1. - junta(u) * .55; t += hoyos(u, 190., .12, .1, .26, 90.) * .07 - hoyos(u, 170., .1, .1, .24, 95.) * .08;
      t *= mix(.16, 1., smoothstep(.0078, .0108, r)); t += (smoothstep(.0106, .0118, r) - smoothstep(.0118, .0142, r)) * .1;
      vec3 c = vec3(.535, .520, .496) * t; c *= mix(vec3(1.018, 1., .972), vec3(.985, 1., 1.02), F(w, 3., 77.)); gl_FragColor = vec4(c, 1.); }`;
  const relieve = `${cuerpo} void main(){ float e = 1. / ${lado.toFixed(1)}, a = alto(u - vec2(e, 0.)), b = alto(u + vec2(e, 0.)), c = alto(u - vec2(0., e)), d = alto(u + vec2(0., e)); gl_FragColor = vec4(normalize(vec3((a - b) * .85, (c - d) * .85, 1.)) * .5 + .5, 1.); }`;
  const pintar = (fragmentShader, colorSpace) => {
    const r = new THREE.WebGLRenderTarget(lado, lado, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 16, colorSpace });
    const q = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { semilla: { value: semilla }, fuerza: { value: fuerza } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader, depthTest: false, depthWrite: false, toneMapped: false }));
    renderer.setRenderTarget(r); q.render(renderer); renderer.setRenderTarget(null); q.material.dispose(); q.dispose(); return r.texture;
  };
  return { map: pintar(color, THREE.SRGBColorSpace), normalMap: pintar(relieve, THREE.NoColorSpace) };
}

/* Letras en volumen, una geometría por letra, con la línea de base en y = 0 */
export function letras(fuente, texto, cuerpo, fondo, tracking = -.028, bisel = .006) {
  let x = 0; const salida = [], k = cuerpo / fuente.data.resolution;
  for (const c of texto) { const gl = fuente.data.glyphs[c] || fuente.data.glyphs['?']; if (c !== ' ') { const g = new THREE.ExtrudeGeometry(fuente.generateShapes(c, cuerpo), { depth: fondo, curveSegments: 16, bevelEnabled: bisel > 0, bevelThickness: bisel, bevelSize: bisel * .6, bevelSegments: 2 }); salida.push({ g, x }); } x += gl.ha * k + tracking * cuerpo * (c === ' ' ? 0 : 1) - (c === ' ' ? cuerpo * .05 : 0); }
  return { partes: salida, ancho: x - tracking * cuerpo };
}
export const unir = l => mergeGeometries(l.partes.map(p => p.g.clone().translate(p.x, 0, 0)));

/* Pintura sobre el muro: un lienzo en metros. Se seca de izquierda a derecha al acercarse */
const PPM = 480;
export function pintura(ancho, alto, dibujar, { color = '#1d1a17', ppm = PPM } = {}) {
  const c = document.createElement('canvas'); c.width = Math.round(ancho * ppm); c.height = Math.round(alto * ppm); const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.textBaseline = 'alphabetic';
  const tono = a => { const v = Math.round(255 * a); return `rgb(${v},${v},${v})`; };
  const api = {
    linea(px, py, w, g = .008, a = 1) { x.fillStyle = tono(a); x.fillRect(px * ppm, py * ppm, w * ppm, Math.max(1, g * ppm)); },
    /* Escribe con corte de línea y devuelve la altura donde termina */
    texto(t, px, py, cuerpo, { peso = 400, a = 1, max = 99, inter = 1.36, tr = -.005, centro = false } = {}) {
      x.fillStyle = tono(a); x.font = `${peso} ${cuerpo * ppm}px Archivo`; x.letterSpacing = `${tr * cuerpo * ppm}px`; x.textAlign = centro ? 'center' : 'left'; let y = py, l = ''; const sale = [];
      for (const p of t.split(' ')) { const s = l ? `${l} ${p}` : p; if (l && x.measureText(s).width > max * ppm) { sale.push(l); l = p; } else l = s; } sale.push(l);
      for (const s of sale) { x.fillText(s, px * ppm, y * ppm); y += cuerpo * inter; } return y;
    },
    ancho(t, cuerpo, peso = 400, tr = -.005) { x.font = `${peso} ${cuerpo * ppm}px Archivo`; x.letterSpacing = `${tr * cuerpo * ppm}px`; return x.measureText(t).width / ppm; }
  };
  dibujar(api); const t = new THREE.CanvasTexture(c); t.anisotropy = 16; t.format = THREE.RedFormat;   // un solo canal: el doble de puntos con menos memoria
  const uSeca = { value: 0 }, m = ambientar(new THREE.MeshStandardMaterial({ color, alphaMap: t, transparent: true, depthWrite: false, roughness: .82, envMapIntensity: .3, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { uniforms: { uSeca }, clave: 'pintura', extraF: 'uniform float uSeca;', color: 'vec2 q = vAlphaMapUv; diffuseColor.a *= smoothstep(0., .34, uSeca * 1.42 - (q.x * .62 + (1. - q.y) * .38) - (n2(wP.xy * 26.) - .5) * .06);' });
  const e = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), m); e.geometry.translate(ancho / 2, -alto / 2, 0); e.receiveShadow = true; e.userData = { uSeca, ancho, alto }; return e;
}

/* Un olivo: ramas que se dividen y hojas que se mueven apenas */
export function olivo(t, hojasN = 5200) {
  const az = azar(11), g = new THREE.Group(), madera = [], puntas = [], arriba = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
  const rama = (p, d, l, r, n) => { const f = p.clone().addScaledVector(d, l), c = new THREE.CylinderGeometry(r * .7, r, l * 1.04, n > 2 ? 9 : 6, 1); c.applyQuaternion(q.setFromUnitVectors(arriba, d)); c.translate((p.x + f.x) / 2, (p.y + f.y) / 2, (p.z + f.z) / 2); madera.push(c); if (n < 3) puntas.push([p.clone(), f.clone()]); if (!n) return;
    const hijos = n > 3 ? 3 : 2 + (az() > .55); for (let i = 0; i < hijos; i++) { const a = i / hijos * 6.283 + az() * 1.6, ab = lerp(.35, .8, az()), e = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)).multiplyScalar(ab).addScaledVector(d, 1).add(new THREE.Vector3(0, .12, 0)).normalize(); rama(f, e, l * lerp(.62, .84, az()), r * .66, n - 1); } };
  rama(new THREE.Vector3(0, 0, 0), new THREE.Vector3(.12, 1, .05).normalize(), 1.7, .15, 5);
  const tronco = new THREE.Mesh(mergeGeometries(madera), ambientar(new THREE.MeshStandardMaterial({ color: 0x6d5c4c, roughness: .95 }), { clave: 'tronco' })); tronco.castShadow = tronco.receiveShadow = true; g.add(tronco);
  const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, .013, .045, .004, 0, .115, 0, -.013, .045, .004], 3)); h.setAttribute('normal', new THREE.Float32BufferAttribute([0, .3, 1, .4, .3, .9, 0, .3, 1, -.4, .3, .9], 3)); h.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, .4, 0, 1, 1, .4], 2)); h.setIndex([0, 1, 2, 0, 2, 3]);
  const m = ambientar(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .62 }), { uniforms: { uT: t }, clave: 'hojas', extraV: '#ifdef USE_INSTANCING\n vec3 ip = instanceMatrix[3].xyz; transformed.x += sin(uT * 1.7 + ip.x * 2.3 + ip.y) * position.y * .22; transformed.z += sin(uT * 2.3 + ip.z * 3.1) * position.y * .18;\n#endif' }); { const f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.vertexShader = 'uniform float uT;\n' + s.vertexShader; }; }
  const hojas = new THREE.InstancedMesh(h, m, hojasN), o = new THREE.Object3D(), c = new THREE.Color(); for (let i = 0; i < hojasN; i++) { const [a, b] = puntas[Math.floor(az() * puntas.length)], s = .24; o.position.lerpVectors(a, b, az()).add(new THREE.Vector3((az() - .5) * s, (az() - .5) * s, (az() - .5) * s)); o.rotation.set(az() * 6.3, az() * 6.3, az() * 6.3); o.scale.setScalar(lerp(.75, 1.5, az())); o.updateMatrix(); hojas.setMatrixAt(i, o.matrix); hojas.setColorAt(i, c.setHSL(lerp(.2, .27, az()), lerp(.12, .26, az()), lerp(.13, .3, az()))); }
  hojas.castShadow = hojas.receiveShadow = true; hojas.frustumCulled = false; g.add(hojas); return g;
}
