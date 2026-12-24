/* Una sola nube de puntos que toma la forma de cada sección. Las posiciones viven en una textura y la placa hace la mezcla. */
import * as THREE from 'three';
import { clamp, cursor, quieto } from '../js/comun.js';
const N = 131072, ANCHO = 1024, FILAS = N / ANCHO;
export const ORDEN = ['retrato', 'obra', 'laboratorio', 'mercado', 'piso', 'birrete', 'areas', 'arroba'];

/* ---------- azar repetible y pinceles para dibujar con puntos ---------- */
let s = 7; const az = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = () => Math.sqrt(-2 * Math.log(az() + 1e-9)) * Math.cos(6.2832 * az());
/** Reparte puntos entre piezas según su peso. Cada pieza devuelve [x, y, z, brillo]. */
function pintar(piezas) {
  const total = piezas.reduce((a, p) => a + p[0], 0), d = new Float32Array(N * 4); let i = 0;
  piezas.forEach(([peso, f], k) => { const n = k === piezas.length - 1 ? N - i : Math.round(N * peso / total); for (let j = 0; j < n && i < N; j++, i++) d.set(f(j / n), i * 4); });
  // se mezclan para que al cambiar de forma los puntos crucen toda la figura
  for (let a = N - 1; a > 0; a--) { const b = az() * (a + 1) | 0; for (let k = 0; k < 4; k++) { const t = d[a * 4 + k]; d[a * 4 + k] = d[b * 4 + k]; d[b * 4 + k] = t; } }
  return d;
}
const linea = (a, b, g = .012, w = .9) => () => { const t = az(); return [a[0] + (b[0] - a[0]) * t + gauss() * g, a[1] + (b[1] - a[1]) * t + gauss() * g, a[2] + (b[2] - a[2]) * t + gauss() * g, w]; };
const largo = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const caja = (cx, cy, cz, w, h, p, luz = .6) => () => { const c = az() * (w * h + h * p + w * p) * 2, q = [az() - .5, az() - .5, az() - .5]; let m; if (c < w * h * 2) { q[2] = az() < .5 ? -.5 : .5; m = q[2] > 0 ? .85 : .35; } else if (c < (w * h + h * p) * 2) { q[0] = az() < .5 ? -.5 : .5; m = q[0] < 0 ? .6 : .4; } else { q[1] = az() < .5 ? -.5 : .5; m = q[1] > 0 ? 1 : .2; } return [cx + q[0] * w, cy + q[1] * h, cz + q[2] * p, luz * m + .1]; };
/** Cilindro entre dos puntos. */
const tubo = (a, b, r1, r2 = r1, luz = .7) => { const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), n = D.clone().normalize(), u = new THREE.Vector3(n.y, -n.x, 0.001).normalize(), v = n.clone().cross(u); return () => { const t = az() < .16 ? (az() < .5 ? 0 : 1) : az(), g = az() * 6.2832, tapa = t === 0 || t === 1, r = (r1 + (r2 - r1) * t) * (tapa ? Math.sqrt(az()) : 1), c = Math.cos(g), e = Math.sin(g); return [A.x + D.x * t + (u.x * c + v.x * e) * r, A.y + D.y * t + (u.y * c + v.y * e) * r, A.z + D.z * t + (u.z * c + v.z * e) * r, luz * (.45 + .55 * Math.max(0, u.x * c * -.6 + v.z * e))]; }; };

/** El retrato es una trama ordenada, como un medio tono: un punto por celda y la luz define su tamaño. */
function retrato(img) {
  const w = 262, h = Math.round(w * img.height / img.width), leer = f => { const x = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.filter = f; x.drawImage(img, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; }, p = leer('none'), q = leer('blur(7px)'), lum = (d, k) => (d[k] * .3 + d[k + 1] * .59 + d[k + 2] * .11) / 255;
  const d = new Float32Array(N * 4), esc = 4.3 / h, cab = q => Math.sqrt(Math.max(0, 1 - q)), P = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (j * w + i) * 4; if (p[k + 3] < 130) continue; const l = lum(p, k), m = q[k + 3] ? lum(q, k) : l, py = j / h; P.push([i + (j % 2) * .5, j, l + (l - m) * (py < .37 ? .75 : 1.3), p[k + 3] / 255]); }
  for (let i = P.length - 1; i > 0; i--) { const b = az() * (i + 1) | 0;[P[i], P[b]] = [P[b], P[i]]; }
  for (let i = 0; i < N; i++) { const [a, b, l, al] = P[i % P.length], px = a / w, py = b / h, pie = Math.max(0, 1 - Math.max(0, py - .76) / .24), cara = clamp((.385 - py) / .05), v = clamp((l - .07) / .72);
    const zc = cab(((px - .51) / .18) ** 2 + ((py - .2) / .2) ** 2) * .5, zt = cab(((px - .5) / .5) ** 2) * .36 * clamp((py - .34) / .12), luz = cara * v ** 1.15 + (1 - cara) * v ** 1.9 * .7;
    d.set([(a - w / 2) * esc, (h / 2 - b) * esc, Math.max(zc, zt) - .25 - (i < P.length ? 0 : .3), i < P.length ? (luz * .97 + .03) * pie * al : 0], i * 4); }
  return d;
}
function obra() {
  const X = [-1.15, -.38, .38, 1.15], Z = [-.6, .6], Y = [-1.7, -1.02, -.34, .34, 1.02], P = [], L = (a, b, g, w) => P.push([largo(a, b) * .62, linea(a, b, g * .6, w * .82)]);
  Y.forEach((y, i) => { if (i < 4 || 1) P.push([i === 4 ? 1.2 : 3.4, () => { const x = az(), z = az(); if (i === 4 && x > .52) return [X[0] + x * 2.3, y + gauss() * .01, -.6 + z * 1.2, .06]; return [-1.27 + x * 2.54, y + (az() < .5 ? .035 : -.035), -.72 + z * 1.44, .22 + .2 * (1 - z)]; }]); [-.72, .72].forEach(z => L([-1.27, y, z], [1.27, y, z], .014, .95)); [-1.27, 1.27].forEach(x => L([x, y, -.72], [x, y, .72], .012, .7)); });
  X.forEach((x, i) => Z.forEach(z => { const sube = i < 2 ? 1.55 : 1.02; P.push([1.5, caja(x, (sube - 1.7) / 2, z, .1, sube + 1.7, .1, .95)]); if (i < 3) L([x, 1.02, z], [x, 1.42 + az() * .2, z], .006, .8); }));
  const g = [2.0, 0, -.35]; for (const a of [-.09, .09]) for (const b of [-.09, .09]) L([g[0] + a, -1.75, g[2] + b], [g[0] + a, 2.2, g[2] + b], .005, .95);
  for (let y = -1.75; y < 2.1; y += .19) { L([g[0] - .09, y, g[2] + .09], [g[0] + .09, y + .19, g[2] + .09], .004, .7); L([g[0] + .09, y, g[2] - .09], [g[0] - .09, y + .19, g[2] - .09], .004, .5); }
  L([2.75, 2.2, g[2]], [-1.5, 2.2, g[2]], .008, 1); L([2.75, 2.34, g[2]], [-1.35, 2.3, g[2]], .006, .9); for (let x = -1.4; x < 2.7; x += .2) L([x, 2.2, g[2]], [x + .1, 2.32, g[2]], .004, .6); L([2, 2.75, g[2]], [-.9, 2.32, g[2]], .004, .7); L([2, 2.75, g[2]], [2.7, 2.32, g[2]], .004, .7); L([2, 2.2, g[2]], [2, 2.75, g[2]], .02, .9); P.push([.6, caja(2.62, 2.05, g[2], .24, .26, .2, 1)]); L([-.75, 2.2, g[2]], [-.75, 1.72, g[2]], .004, .8); P.push([.5, caja(-.75, 1.66, g[2], .6, .06, .1, 1)]);
  P.push([2.4, () => { const a = az() * 6.283, r = 1.4 + Math.sqrt(az()) * 1.7; return [Math.cos(a) * r + .3, -1.74, Math.sin(a) * r * .7, .12]; }]); return pintar(P);
}
function laboratorio() {
  const P = [[3, caja(.1, -1.72, 0, 1.75, .2, 1.1, .8)], [1.3, caja(.72, -1.45, 0, .5, .4, .72, .7)],
    // brazo curvo
    [4.2, () => { const t = az(), a = -1.35 + t * 2.55, r = 1.32, q = (az() - .5) * .34, z = (az() - .5) * .42, b = az() < .5; const R = r + (b ? Math.sign(q) * .17 : q); return [-.3 + Math.cos(a) * R, -.25 + Math.sin(a) * R, b ? z : Math.sign(z) * .21, b ? .55 + (q > 0 ? .3 : 0) : .5]; }],
    [2.1, caja(-.35, -.62, 0, 1.25, .09, 1, .95)], [.8, tubo([-.35, -1.6, 0], [-.35, -.9, 0], .2, .16, .7)],
    [2.6, tubo([-.35, .25, 0], [-.02, 1.35, 0], .27, .27, .9)], [1.8, tubo([.02, 1.42, 0], [.3, 2.2, 0], .17, .17, 1)], [.7, tubo([.3, 2.2, 0], [.36, 2.36, 0], .23, .23, 1)], [.9, tubo([-.38, .24, 0], [-.42, -.02, 0], .33, .25, .9)],
    [.7, tubo([-.42, 0, 0], [-.46, -.4, 0], .12, .08, 1)], [.5, tubo([-.58, .02, .1], [-.86, -.28, .22], .1, .07, .8)], [.5, tubo([-.26, 0, -.1], [-.1, -.32, -.2], .1, .07, .8)], [.9, tubo([.78, -.72, -.42], [.78, -.72, .42], .2, .2, .9)], [.25, caja(-.42, -.555, 0, .7, .02, .24, 1.4)] ];
  // células alrededor
  for (let i = 0; i < 26; i++) { const a = az() * 6.283, r = 1.9 + az() * .9, c = [Math.cos(a) * r, (az() - .5) * 3.8, Math.sin(a) * r * .5 - .3], t = .07 + az() * .15; P.push([t * 2, () => { const u = az() * 2 - 1, g = az() * 6.283, q = Math.sqrt(1 - u * u), n = az() < .25 ? .35 : 1; return [c[0] + q * Math.cos(g) * t * n, c[1] + u * t * n, c[2] + q * Math.sin(g) * t * n, n < 1 ? 1 : .3]; }]); }
  return pintar(P);
}
function mercado() {
  const P = []; let v = -.7; const n = 30, cierre = [];
  for (let i = 0; i < n; i++) { const a = v, d = (az() - .42) * .52; v = clamp(v + d, -1.4, 1.5); const x = -2.35 + i * 4.7 / (n - 1), alto = Math.max(.05, Math.abs(v - a)), sube = v > a, m = (v + a) / 2; cierre.push([x, v]);
    P.push([.2 + alto * .9, caja(x, m, 0, .105, alto, .105, sube ? .7 : .3)]); P.push([.22, linea([x, m - alto / 2 - .08 - az() * .22, 0], [x, m + alto / 2 + .08 + az() * .22, 0], .003, .7)]); }
  P.push([9, () => { const x = (az() - .5) * 5.4, z = -3 + az() * 3.2, r = Math.floor((z + 3) * 9) / 9 - 3, y = -1.75 + Math.sin(x * 1.7 + r * 1.3) * .13 + Math.sin(x * 4.1 - r * 2.2) * .06 + (r + 1.4) * -.05; return [x, y, r, .22 + .3 * clamp(r + 2)]; }]);
  P.push([1.6, () => { const i = az() * (n - 5) | 0, t = az(), m = k => { let s = 0; for (let j = 0; j < 5; j++) s += cierre[Math.min(n - 1, k + j)][1]; return s / 5; }, a = cierre[i + 2], b = cierre[i + 3]; return [a[0] + (b[0] - a[0]) * t, m(i) + (m(i + 1) - m(i)) * t + gauss() * .006, .22, 1.2]; }]); return pintar(P);
}
const piso = () => pintar([[1, () => { const x = (az() - .5) * 17, z = -7 + az() * 10, r = Math.round(z * 4) / 4, y = -2.1 + Math.sin(x * .7 + r * .8) * .2 + Math.sin(x * 1.6 - r * .5) * .1; return [x, y, r + gauss() * .01, .12 + .5 * clamp(1 - Math.abs(r) / 6)]; }]]);
function birrete() {
  const P = [], rot = (x, z) => [(x - z) * .7071, (x + z) * .7071], L = 1.75; const borde = (a, b) => { const p = rot(...a), q = rot(...b); P.push([1.7, linea([p[0], .52, p[1]], [q[0], .52, q[1]], .014, 1)]); P.push([.8, linea([p[0], .42, p[1]], [q[0], .42, q[1]], .01, .5)]); };
  P.push([10, () => { const [x, z] = rot((az() - .5) * 2 * L, (az() - .5) * 2 * L); return [x, .52, z, .36 + .3 * clamp(.5 - x * .25)]; }]); [[-L, -L, L, -L], [L, -L, L, L], [L, L, -L, L], [-L, L, -L, -L]].forEach(e => borde([e[0], e[1]], [e[2], e[3]]));
  P.push([7, () => { const a = az() * 6.283, y = az(), r = 1.14 + y * .05; return [Math.cos(a) * r, .4 - y * .98 - .12 * Math.sin(a), Math.sin(a) * r, .2 + .55 * clamp(-Math.cos(a) * .6 + Math.sin(a) * .5)]; }]); P.push([.5, tubo([0, .53, 0], [0, .62, 0], .1, .1, 1.2)]);
  const e = rot(L * .96, L * .1); P.push([.9, linea([0, .6, 0], [e[0], .56, e[1]], .012, 1.2)]); P.push([.8, linea([e[0], .56, e[1]], [e[0], -.35, e[1]], .012, 1.2)]); P.push([1.4, () => { const t = az(), a = az() * 6.283, r = .05 + t * .09; return [e[0] + Math.cos(a) * r, -.35 - t * .55, e[1] + Math.sin(a) * r, 1.1]; }]); return pintar(P);
}
export const CENTROS = [[-.15, 1.35, .3], [1.45, .55, -.3], [1.0, -1.25, .3], [-.95, -1.2, -.2], [-1.6, .45, .2]];
function areas() {
  const d = new Float32Array(N * 4), R = [.78, .74, .62, .8, .5], corte = [.24, .46, .62, .87, .95];
  for (let i = 0; i < N; i++) { const q = i / N; let k = corte.findIndex(c => q < c); if (k < 0) { const a = az() * 5 | 0, b = (a + 1 + (az() * 2 | 0)) % 5, t = az(), A = CENTROS[a], B = CENTROS[b]; d.set([0, 1, 2].map(j => A[j] + (B[j] - A[j]) * t + gauss() * .008).concat(.42), i * 4); continue; }
    const u = 1 - 2 * az(), g = az() * 6.283, w = Math.sqrt(1 - u * u), n = az() < .3 ? .42 + az() * .1 : 1, r = R[k] * n; d.set([CENTROS[k][0] + w * Math.cos(g) * r, CENTROS[k][1] + u * r, CENTROS[k][2] + w * Math.sin(g) * r, n < 1 ? .95 : .3 + .35 * clamp(u * .7 - w * Math.cos(g) * .5)], i * 4); }
  return d;
}
async function arroba() {
  await document.fonts.load('500 300px Geist', '@'); const c = Object.assign(document.createElement('canvas'), { width: 420, height: 420 }), x = c.getContext('2d', { willReadFrequently: true }); x.font = '500 390px Geist, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('@', 210, 200); const p = x.getImageData(0, 0, 420, 420).data, P = [], B = [], en = (i, j) => p[(j * 420 + i) * 4 + 3] > 128;
  for (let j = 2; j < 418; j++) for (let i = 2; i < 418; i++) if (en(i, j)) { P.push([i, j]); if (!en(i - 2, j) || !en(i + 2, j) || !en(i, j - 2) || !en(i, j + 2)) B.push([i, j]); }
  const e = 4 / 420, f = (L, z, w) => () => { const [i, j] = L[az() * L.length | 0]; return [(i + az() - 210) * e, (210 - j - az()) * e, z(), w]; }; return pintar([[5, f(P, () => .28 + gauss() * .01, .62)], [1.5, f(P, () => -.28, .16)], [3.2, f(B, () => (az() - .5) * .56, .55)], [1.2, f(B, () => .29, 1.2)]]);
}

const VERT = `
precision highp float; uniform highp sampler2D uPos; uniform float uA,uB,uP,uT,uPx,uE,uCaos,uFoco,uFocoF,uAp,uRet; uniform vec3 uM; uniform vec2 uV; attribute float aI; varying float vL,vC; varying vec2 vXY;
float h(float n){ return fract(sin(n*12.9898)*43758.5453); }
vec4 leer(float f){ return texelFetch(uPos,ivec2(int(mod(aI,${ANCHO}.)),int(f)*${FILAS}+int(aI/${ANCHO}.)),0); }
vec3 giro(vec3 p,float t){ return vec3(sin(p.y*1.7+t)+sin(p.z*2.3-t*.7),sin(p.z*1.9+t*.8)+sin(p.x*2.1+t*.5),sin(p.x*1.6-t*.6)+sin(p.y*2.4+t*.9)); }
void main(){ float r=h(aI+.5),r2=h(aI+91.7); vec4 a=leer(uA),b=leer(uB); float q=clamp(uP*1.7-r*.7,0.,1.); q=q*q*(3.-2.*q); vec4 p=mix(a,b,q); float v=sin(q*3.14159);
  vec3 g=giro(p.xyz*1.1+r*.6,uT*.35); p.xyz+=g*(v*(.42+.5*r2)+.006*(1.-uRet)+uCaos*(.7+r)); float pol=uRet>.5?(p.w<.0004?step(.985,r2):0.):step(.984,r2); p.xyz+=giro(vec3(r*40.,r2*40.,r*r2*90.),uT*.12)*pol*(.7+r*1.6+uRet); p.w+=pol*uRet*.4;
  // una esfera por área: la elegida respira, las otras bajan
  float k=0.; if(uFocoF>.001){ float d=99.; vec3 cc=vec3(0); int e=0; vec3 C[5]=vec3[5](${CENTROS.map(c => `vec3(${c.map(n => n.toFixed(2)).join()})`).join()}); for(int i=0;i<5;i++){ float l=distance(p.xyz,C[i]); if(l<d){ d=l; e=i; cc=C[i]; } } float si=float(e)==uFoco?1.:0.; if(uFoco>=0.){ p.xyz=mix(p.xyz,cc+(p.xyz-cc)*mix(.86,1.22,si),uFocoF); k=mix(-.62,.7,si)*uFocoF; } }
  vec4 w=modelMatrix*vec4(p.xyz,1.); vec3 m=w.xyz-uM; float dd=dot(m.xy,m.xy),f=exp(-dd*3.2)*uE; w.xy+=normalize(m.xy+1e-4)*f*(.24+.3*r)+uV*f*(1.+r*2.); w.z+=f*(.6*r2);
  vec4 mv=viewMatrix*w; gl_Position=projectionMatrix*mv; float l=p.w*(1.+k); vL=l*uAp*(1.+f*.7); vXY=vec2(dot(normalize(w.xyz-vec3(modelMatrix[3])),vec3(-.75,.45,.3)),r); vC=smoothstep(4.,14.,-mv.z);
  gl_PointSize=uPx*mix(.62+.62*r2+.5*l+v*.35,.55+1.75*sqrt(clamp(l,0.,1.)),uRet)/-mv.z; vL=mix(vL,vL>0.?.16*uAp+vL*.95:0.,uRet*step(.004,l)); }`;
const FRAG = `precision highp float; varying float vL,vC; varying vec2 vXY; void main(){ vec2 q=gl_PointCoord-.5; float d=length(q),a=smoothstep(.5,.24,d); if(a<.01) discard; vec3 fria=vec3(.50,.66,1.),blanca=vec3(1.,.97,.93),calida=vec3(1.,.63,.42); float t=vXY.x*.5+.5; vec3 c=mix(fria,blanca,smoothstep(.18,.62,t)); c=mix(c,calida,smoothstep(.72,1.,t)*.7); c=mix(c,blanca,smoothstep(.6,1.1,vL)*.45); gl_FragColor=vec4(c*vL*a*.92,1.); }`;

export async function crearPuntos(canvas, url) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setClearColor(0, 0);
  const img = new Image(); img.src = url; await img.decode(); const respiro = () => new Promise(k => setTimeout(k, 0)), datos = new Float32Array(N * 4 * ORDEN.length), F = { retrato: () => retrato(img), obra, laboratorio, mercado, piso, birrete, areas, arroba };
  for (let i = 0; i < ORDEN.length; i++) { datos.set(await F[ORDEN[i]](), i * N * 4); await respiro(); }
  const tex = new THREE.DataTexture(datos, ANCHO, FILAS * ORDEN.length, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true;
  const geo = new THREE.BufferGeometry(), ids = new Float32Array(N); for (let i = 0; i < N; i++) ids[i] = i; geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); geo.setAttribute('aI', new THREE.BufferAttribute(ids, 1));
  const u = { uPos: { value: tex }, uM: { value: new THREE.Vector3(99, 99, 0) }, uV: { value: new THREE.Vector2() } }; for (const k of 'uA uB uP uT uPx uE uCaos uFoco uFocoF uAp uRet'.split(' ')) u[k] = { value: 0 };
  const nube = new THREE.Points(geo, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })); nube.frustumCulled = false; nube.rotation.order = 'XYZ';
  const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 60); cam.position.z = 10; escena.add(nube); let W, H, alto, ancho, dpr = Math.min(devicePixelRatio, 2), lento = 0, foco = -1, focoF = 0, e = 0;
  const medir = () => { W = innerWidth; H = innerHeight; r.setPixelRatio(dpr); r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); alto = 20 * Math.tan(cam.fov * Math.PI / 360); ancho = alto * cam.aspect; }; medir(); addEventListener('resize', medir);
  return { /** a → b con avance p; f: lugar, tamaño y giro ya mezclados */
    dibujar(t, dt, a, b, p, f, area, aparece) {
      e += ((cursor.dentro && !quieto ? 1 : 0) - e) * .06; if (area >= 0) foco = area; focoF += ((area >= 0 ? 1 : 0) - focoF) * (1 - Math.exp(-dt * 7)); u.uFoco.value = foco; u.uFocoF.value = focoF * f.areas;
      u.uA.value = ORDEN.indexOf(a); u.uB.value = ORDEN.indexOf(b); u.uP.value = p; u.uT.value = quieto ? 0 : t; u.uRet.value = f.ret; u.uE.value = e; u.uCaos.value = (1 - aparece) * 1.7; u.uAp.value = Math.min(1, aparece * 1.4) * f.luz; u.uPx.value = H * dpr * .0168 * Math.sqrt(f.esc); u.uM.value.set((cursor.sx / W - .5) * ancho, (.5 - cursor.sy / H) * alto, 0); u.uV.value.set(clamp(cursor.vx / W, -.04, .04) * ancho, clamp(-cursor.vy / H, -.04, .04) * alto);
      nube.position.set(f.x * ancho, f.y * alto, f.z); nube.scale.setScalar(f.esc * Math.min(1, cam.aspect / 1.45)); nube.rotation.set(f.rx + cursor.ny * .07, f.ry + cursor.nx * f.gira + (quieto ? 0 : Math.sin(t * .32) * f.solo), 0); r.render(escena, cam);
      if (dt > .024) { if (++lento > 45 && dpr > .8) { dpr *= .8; lento = 0; medir(); } } else lento = Math.max(0, lento - .5);
    } };
}
