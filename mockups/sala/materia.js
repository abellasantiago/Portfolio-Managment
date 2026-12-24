/* Materia de la sala: hormigón, letras en volumen, pintura sobre el muro y un olivo. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { lerp } from '../comun/nucleo.js';

export const azar = semilla => { let s = semilla * 9301 + 7; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
export const RUIDO = `float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;

/* La luz de cielo entra por los lucernarios, el patio y el final: lejos de ellos el hormigón se oscurece */
const AMBIENTE = `float luzDe(vec3 w){ float s = 0.; s += exp(-pow((w.z - 2.3) / 3.4, 2.)); s += exp(-pow((w.z + 12.7) / 3.4, 2.)); s += exp(-pow((w.z + 28.7) / 3.4, 2.)); s += exp(-pow((w.z + 62.7) / 3.4, 2.)); s += exp(-pow((w.z + 78.7) / 3.4, 2.));
  s += smoothstep(-32.5, -38., w.z) * smoothstep(-56., -50.5, w.z) * 1.25; s += smoothstep(-86., -98., w.z) * .9; s += smoothstep(6., 12., w.z) * .5; return .4 + .72 * min(s, 1.3) * mix(.8, 1.08, clamp(w.y / 6.4, 0., 1.)); }`;
export function ambientar(m, { hormigon = false, extraV = '', extraF = '', color = '', uniforms = {}, clave = '' } = {}) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = 'varying vec3 wP, wN;\n' + s.vertexShader.replace('#include <project_vertex>', `${extraV}\n#include <project_vertex>
      vec4 wq = vec4(transformed, 1.); vec3 wn = objectNormal;
      #ifdef USE_INSTANCING
      wq = instanceMatrix * wq; wn = mat3(instanceMatrix) * wn;
      #endif
      wP = (modelMatrix * wq).xyz; wN = mat3(modelMatrix) * wn;`);
    s.fragmentShader = `varying vec3 wP, wN;\n${RUIDO}\n${AMBIENTE}\n${extraF}\n` + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n${hormigon ? `
      vec3 an = abs(normalize(wN)); vec2 pc = an.x > .5 ? wP.zy : an.y > .5 ? wP.xz : wP.xy; float ph = h2(floor(pc / vec2(2.4, 1.2) + .001) + an.xy * 17.);
      diffuseColor.rgb *= (.955 + .09 * ph) * mix(.86, 1.1, fbm(pc * .42 + 4.)) * mix(.965, 1.03, n2(pc * vec2(5., 7.)));
      if (an.y < .5) { float ch = n2(vec2(pc.x * 3.2, pc.y * .22)) * n2(vec2(pc.x * 9., 3.)); diffuseColor.rgb *= 1. - .2 * smoothstep(.34, .8, ch) * smoothstep(1.2, 6., wP.y); }
      diffuseColor.rgb *= mix(vec3(1.), vec3(1.012, .998, .98), ph);` : ''}\n${color}`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n float lz = luzDe(wP); reflectedLight.indirectDiffuse *= lz; reflectedLight.indirectSpecular *= lz;');
  };
  m.customProgramCacheKey = () => `sala-${hormigon}-${clave}`; return m;
}

/* Encofrado de 2,4 × 1,2 m: juntas finas, perforaciones y poros */
export function texturaHormigon(semilla = 1, perforado = true) {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), az = azar(semilla);
  x.fillStyle = '#c0beba'; x.fillRect(0, 0, S, S);
  const mancha = (px, py, r, col) => { for (const ox of [0, S, -S]) for (const oy of [0, S, -S]) { if (px + ox + r < 0 || px + ox - r > S || py + oy + r < 0 || py + oy - r > S) continue; const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, r); g.addColorStop(0, `rgba(${col[0]},${col[1]})`); g.addColorStop(1, `rgba(${col[0]},0)`); x.fillStyle = g; x.fillRect(px + ox - r, py + oy - r, r * 2, r * 2); } };
  for (const [n, a, b, f] of [[60, 120, 380, .035], [520, 8, 40, .022], [4200, 1, 3.4, .06]]) for (let i = 0; i < n; i++) mancha(az() * S, az() * S, lerp(a, b, az()), [az() > .5 ? '255,252,246' : '62,54,47', f]);
  for (let i = 0; i < 260; i++) { const r = lerp(.8, 3, az() * az()), px = az() * S, py = az() * S; x.fillStyle = 'rgba(52,45,39,.55)'; x.beginPath(); x.ellipse(px, py, r, r * .8, az() * 3, 0, 7); x.fill(); x.fillStyle = 'rgba(255,250,242,.3)'; x.fillRect(px - r, py + r * .8, r * 2, .8); }
  const junta = (a, b, w, h) => { x.fillStyle = 'rgba(48,41,35,.62)'; x.fillRect(a, b, w, h); x.fillStyle = 'rgba(255,250,242,.28)'; x.fillRect(a + (w < h ? w : 0), b + (h < w ? h : 0), w, h); };
  junta(0, 0, S, 2.4); junta(0, S / 2, S, 2.4); junta(0, 0, 2.4, S);
  if (perforado) for (const py of [.25, .75]) for (const px of [.14, .86]) { const g = x.createRadialGradient(px * S, py * S + 2, 1, px * S, py * S, 11); g.addColorStop(0, 'rgba(30,25,21,.95)'); g.addColorStop(.7, 'rgba(58,50,43,.8)'); g.addColorStop(.86, 'rgba(255,250,242,.3)'); g.addColorStop(1, 'rgba(255,250,242,0)'); x.fillStyle = g; x.beginPath(); x.arc(px * S, py * S, 11, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 12; return t;
}

/* Letras en volumen, una geometría por letra, con la línea de base en y = 0 */
export function letras(fuente, texto, cuerpo, fondo, tracking = -.028, bisel = .006) {
  let x = 0; const salida = [], k = cuerpo / fuente.data.resolution;
  for (const c of texto) { const gl = fuente.data.glyphs[c] || fuente.data.glyphs['?']; if (c !== ' ') { const g = new THREE.ExtrudeGeometry(fuente.generateShapes(c, cuerpo), { depth: fondo, curveSegments: 9, bevelEnabled: bisel > 0, bevelThickness: bisel, bevelSize: bisel * .6, bevelSegments: 1 }); salida.push({ g, x }); } x += gl.ha * k + tracking * cuerpo * (c === ' ' ? 0 : 1) - (c === ' ' ? cuerpo * .05 : 0); }
  return { partes: salida, ancho: x - tracking * cuerpo };
}
export const unir = l => mergeGeometries(l.partes.map(p => p.g.clone().translate(p.x, 0, 0)));

/* Pintura sobre el muro: un lienzo en metros. Se seca de izquierda a derecha al acercarse */
const PPM = 330;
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
  dibujar(api); const t = new THREE.CanvasTexture(c); t.anisotropy = 16;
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
