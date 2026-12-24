/* Acabado de la imagen: sombras de contacto, sol en el aire, resplandor y revelado. Ajusta sola la resolución para no perder fluidez. */
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const VERT = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const PROF = `uniform sampler2D tDepth; uniform mat4 P;
  float lejos(vec2 q){ return P[3][2] / (texture2D(tDepth, q).x * 2. - 1. + P[2][2]); }
  vec3 vista(vec2 q){ float d = lejos(q); vec2 n = q * 2. - 1.; return vec3(d * (n.x + P[2][0]) / P[0][0], d * (n.y + P[2][1]) / P[1][1], -d); }
  float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }`;

export function crearPost(renderer, { sol = null, chico = false, claros = [0], ...inicial } = {}) {
  const op = { ao: 1, radio: .55, aire: .12, resplandor: .3, grano: .006, nitidez: .55, vineta: .22, exposicion: 1, contraste: 1.06, saturacion: 1.04, ...inicial };
  const rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
  const escena = samples => { const r = rt({ depthBuffer: true, samples }); r.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); return r; }, base = escena(chico ? 2 : 4), plena = chico ? base : escena(4);   // plena: la que se usa con la cámara quieta
  const m1 = rt(), m2 = rt(), b1 = rt(), b2 = rt(), c1 = rt(), c2 = rt(), P = { value: new THREE.Matrix4() }, tDepth = { value: base.depthTexture }, cuadroN = { value: 0 };
  const quad = new FullScreenQuad(), mat = (uniforms, fragmentShader, defines = {}) => new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader, defines, depthTest: false, depthWrite: false, toneMapped: false });

  /* A media resolución: r, cuánta luz ambiente llega; g, sol atravesando el aire; b, distancia */
  const medio = mat({ tDepth, P, cuadroN, px: { value: new THREE.Vector2() }, radio: { value: op.radio }, tSombra: { value: null }, mSombra: { value: new THREE.Matrix4() }, mCam: { value: new THREE.Matrix4() }, largo: { value: 34 }, claros: { value: claros }, tarde: { value: 0 } },
    `varying vec2 u; uniform vec2 px; uniform float radio, largo; uniform sampler2D tSombra; uniform mat4 mSombra, mCam; uniform float claros[${claros.length}], tarde; ${PROF}
    #include <packing>
    void main(){
      vec3 p = vista(u); float d = -p.z, az = ign(gl_FragCoord.xy), oc = 0.;
      #ifdef CON_AO
      if (d < 120.) {
        vec3 r = vista(u + vec2(px.x, 0.)) - p, l = p - vista(u - vec2(px.x, 0.)), a = vista(u + vec2(0., px.y)) - p, b = p - vista(u - vec2(0., px.y));
        vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(a.z) < abs(b.z) ? a : b));
        float R = radio * P[1][1] * .5 / d, r2 = radio * radio;
        R = min(R, .22);
        for (int i = 0; i < 9; i++) { float k = (float(i) + az) / 9., g = k * 6.2832 * 5. + az * 6.2832; vec2 o = vec2(cos(g) * px.x / px.y, sin(g)) * k * R; vec3 v = vista(u + o) - p; float vv = dot(v, v), vn = dot(v, n), f = max(r2 - vv, 0.); oc += f * f * f * max((vn - .012 * d * .12 - .004) / (.0006 + vv), 0.); }
        oc = oc * 1.15 / (r2 * r2 * radio * 9.);
      }
      #endif
      float luz = 0.;
      #ifdef CON_AIRE
      vec3 o = mCam[3].xyz, w = (mCam * vec4(p, 1.)).xyz, dir = w - o; float t = min(length(dir), largo); dir = normalize(dir);
      for (int i = 0; i < 14; i++) { float s = (float(i) + az) / 14.; vec3 q = o + dir * s * t; float bajo = smoothstep(-82., -92., q.z) * tarde * .4; for (int j = 0; j < ${claros.length}; j++) { float e = (q.z - claros[j]) * .42; bajo += exp(-e * e); } if (bajo < .02) continue; vec4 c = mSombra * vec4(q, 1.); c.xyz /= c.w; if (c.x > 0. && c.x < 1. && c.y > 0. && c.y < 1. && c.z < 1.) luz += bajo * step(c.z - .0012, unpackRGBAToDepth(texture2D(tSombra, c.xy))) * smoothstep(0., .08, min(min(c.x, 1. - c.x), min(c.y, 1. - c.y))); }
      luz *= t / 14.;
      #endif
      gl_FragColor = vec4(clamp(1. - oc, 0., 1.), luz, d, 1.);
    }`, { ...(chico ? {} : { CON_AO: 1 }), ...(sol && !chico ? { CON_AIRE: 1 } : {}) });
  const parejo = mat({ t: { value: null }, eje: { value: new THREE.Vector2() } }, `varying vec2 u; uniform sampler2D t; uniform vec2 eje; void main(){ vec4 c = texture2D(t, u); vec2 s = c.rg * .2; float w = .2; for (int i = 1; i < 5; i++) { float g = exp(-float(i * i) * .09); for (int k = -1; k < 2; k += 2) { vec4 q = texture2D(t, u + eje * float(i * k)); float p = g * .2 * max(0., 1. - abs(q.b - c.b) / (.05 + c.b * .035)); s += q.rg * p; w += p; } } gl_FragColor = vec4(s / w, c.b, 1.); }`);
  const brillo = mat({ t: { value: null }, px: { value: new THREE.Vector2() } }, 'varying vec2 u; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { vec3 q = texture2D(t, u + (vec2(float(i % 2), float(i / 2)) - .5) * px * 2.).rgb; q = min(q, vec3(6.)); float l = max(q.r, max(q.g, q.b)); c += q * smoothstep(.85, 1.6, l) / (1. + l * .15); } gl_FragColor = vec4(c * .25, 1.); }');
  const gauss = mat({ t: { value: null }, eje: { value: new THREE.Vector2() } }, 'varying vec2 u; uniform sampler2D t; uniform vec2 eje; void main(){ vec3 c = vec3(0.); float w = 0.; for (int i = -7; i < 8; i++) { float g = exp(-float(i * i) / 22.); c += texture2D(t, u + eje * float(i)).rgb * g; w += g; } gl_FragColor = vec4(c / w, 1.); }');
  const fin = mat({ t: { value: base.texture }, tMedio: { value: m1.texture }, tCerca: { value: b1.texture }, tLejos: { value: c1.texture }, tDepth, P, cuadroN, px: { value: new THREE.Vector2() }, tam: { value: new THREE.Vector2() }, tPlena: { value: plena.texture }, tamP: { value: new THREE.Vector2() }, mezcla: { value: 0 }, ...Object.fromEntries(Object.entries(op).map(([k, v]) => [k, { value: v }])), colorAire: { value: new THREE.Color('#ffe2b8') }, sombra: { value: new THREE.Color('#1c1a19') }, velo: { value: 0 } },
    `varying vec2 u; uniform sampler2D t, tMedio, tCerca, tLejos; uniform sampler2D tPlena; uniform vec2 px, tam, tamP; uniform float mezcla, nitidez, ao, aire, resplandor, grano, vineta, exposicion, contraste, saturacion, cuadroN, velo; uniform vec3 colorAire, sombra; ${PROF}
    vec3 neutro(vec3 c){ float x = min(c.r, min(c.g, c.b)), o = x < .08 ? x - 6.25 * x * x : .04; c -= o; float p = max(c.r, max(c.g, c.b)); if (p < .76) return c; float d = .24, n = 1. - d * d / (p + d - .76); c *= n / p; float g = 1. - 1. / (.15 * (p - n) + 1.); return mix(c, vec3(n), g); }
    /* Lleva la imagen a la resolución de la pantalla sin ablandarla: filtro de Catmull-Rom y un realce que no deja halos */
    vec3 nitida(sampler2D t, vec2 tam, vec2 q){ vec2 p = q * tam, b = floor(p - .5) + .5, f = p - b, e = 1. / tam; vec2 w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w12 = w1 + w2, c0 = (b - 1.) * e, c3 = (b + 2.) * e, c12 = (b + w2 / w12) * e;
      vec3 m = min(texture2D(t, c12).rgb, 8.), n = min(texture2D(t, vec2(c12.x, c0.y)).rgb, 8.), s = min(texture2D(t, vec2(c12.x, c3.y)).rgb, 8.), o = min(texture2D(t, vec2(c0.x, c12.y)).rgb, 8.), r = min(texture2D(t, vec2(c3.x, c12.y)).rgb, 8.);
      float k = w12.x * w12.y, kn = w12.x * w0.y, ks = w12.x * w3.y, ko = w0.x * w12.y, kr = w3.x * w12.y; vec3 c = (m * k + n * kn + s * ks + o * ko + r * kr) / (k + kn + ks + ko + kr);
      vec3 mn = min(m, min(min(n, s), min(o, r))), mx = max(m, max(max(n, s), max(o, r))); c += (c - (n + s + o + r) * .25) * nitidez; return clamp(c, mn * .96, mx * 1.02); }
    void main(){
      vec3 c = mezcla < 1. ? nitida(t, tam, u) : vec3(0.); if (mezcla > 0.) c = mix(c, nitida(tPlena, tamP, u), mezcla); float d = lejos(u); vec2 m = vec2(0.); float w = 1e-4;
      for (int i = 0; i < 4; i++) { vec4 q = texture2D(tMedio, u + (vec2(float(i % 2), float(i / 2)) - .5) * px); float k = 1. / (.02 + abs(q.b - d) / d); m += q.rg * k; w += k; } m /= w;
      float oc = d > 110. ? 1. : mix(1., m.r, ao); c *= mix(sombra, vec3(1.), oc) ;
      c += colorAire * (1. - exp(-m.g * aire));
      c += (texture2D(tCerca, u).rgb * .6 + texture2D(tLejos, u).rgb) * resplandor;
      vec2 v = u - .5; c *= 1. - dot(v, v) * vineta * 2.2;
      c = neutro(c * exposicion); float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, saturacion);
      c = pow(max(c, 0.), vec3(1. / 2.2)); c = mix(c, c * c * (3. - 2. * c), (contraste - 1.) * 2.5);
      c += (ign(gl_FragCoord.xy + cuadroN * 5.588) - .5) * grano; gl_FragColor = vec4(mix(c, vec3(.87, .85, .81), velo), 1.);
    }`);

  /* La pantalla va siempre a su resolución; la escena, a la que el equipo sostiene. MARCHA y QUIETA son topes en puntos */
  const clamp01 = v => Math.min(1, Math.max(0, v)); let mez = 0; const MARCHA = 1.9e6, QUIETA = 4.6e6; let W = 1, H = 1, tope = 1, escala = 1, escalaQ = 1, suma = 0, n = 0, espera = 30, pendiente = 0;
  const aplicar = () => {
    renderer.setPixelRatio(tope); renderer.setSize(W, H, false); const total = W * H * tope * tope, lado = (max, e) => Math.min(1, Math.sqrt(max / total)) * e * tope, a = chico ? tope * escala : lado(MARCHA, escala), q = Math.max(a, lado(QUIETA, escalaQ)), w = Math.round(W * a), h = Math.round(H * a), z = (r, k) => r.setSize(Math.max(1, Math.round(w / k)), Math.max(1, Math.round(h / k)));
    z(base, 1); if (plena !== base) plena.setSize(Math.round(W * q), Math.round(H * q)); z(m1, 2.4); z(m2, 2.4); z(b1, 4); z(b2, 4); z(c1, 16); z(c2, 16); medio.uniforms.px.value.set(2.4 / w, 2.4 / h); fin.uniforms.px.value.set(2.4 / w, 2.4 / h); brillo.uniforms.px.value.set(1 / w, 1 / h);
  };
  const pasar = (m, destino) => { quad.material = m; renderer.setRenderTarget(destino); quad.render(renderer); };
  const doble = (m, a, b, kx = 1) => { const { width: w, height: h } = a; m.uniforms.t.value = a.texture; m.uniforms.eje.value.set(kx / w, 0); pasar(m, b); m.uniforms.t.value = b.texture; m.uniforms.eje.value.set(0, kx / h); pasar(m, a); };
  return {
    u: fin.uniforms, medio: medio.uniforms, get escala() { return escala; },
    medir(w, h, dpr) { W = w; H = h; tope = dpr; aplicar(); },
    /* Si en marcha no llega a 60 cuadros, baja la resolución de a poco; el cambio espera a que la cámara frene */
    ritmo(ms, fija) { if (fija) { espera = 8; if (pendiente) { escala = pendiente; pendiente = 0; aplicar(); } return; } if (ms > 90 || ms < 4 || espera-- > 0) return; suma += ms; if (++n < 45) return; const media = suma / n; suma = n = 0; if (media > 18.6 && escala > .6) pendiente = Math.max(.6, escala * .87); },
    /* Antes de abrir las puertas: elige las resoluciones que este equipo sostiene, andando y quieta */
    calibrar(ms, quieta) { const k = Math.min(1, Math.sqrt(13.5 / ms)), q = Math.min(1, Math.sqrt(30 / quieta)); if (k < .97 || q < .97) { escala = Math.max(.6, k); escalaQ = Math.max(.5, q); aplicar(); } },
    get tamanos() { return { pantalla: [renderer.domElement.width, renderer.domElement.height], marcha: [base.width, base.height], quieta: [plena.width, plena.height] }; },
    render(scene, camera, fija = false, gradual = false) {
      /* Al frenar, la imagen a resolución completa entra de a poco; al salir, se va de a poco: el cambio no se nota */
      mez = plena === base ? 0 : gradual ? clamp01(mez + (fija ? .125 : -.2)) : fija ? 1 : 0; fin.uniforms.mezcla.value = mez * mez * (3 - 2 * mez);
      const b = fija ? plena : base; tDepth.value = b.depthTexture; fin.uniforms.tam.value.set(base.width, base.height); fin.uniforms.tamP.value.set(plena.width, plena.height);
      const auto = renderer.info.autoReset; renderer.setRenderTarget(b); renderer.render(scene, camera); P.value.copy(camera.projectionMatrix); cuadroN.value = (cuadroN.value + 1) % 64;
      if (!chico) { if (sol?.shadow.map) { medio.uniforms.tSombra.value = sol.shadow.map.texture; medio.uniforms.mSombra.value.copy(sol.shadow.matrix); } medio.uniforms.mCam.value.copy(camera.matrixWorld); pasar(medio, m1); doble(parejo, m1, m2); }
      brillo.uniforms.t.value = b.texture; pasar(brillo, b1); doble(gauss, b1, b2); gauss.uniforms.t.value = b1.texture; gauss.uniforms.eje.value.set(1 / c1.width, 0); pasar(gauss, c2); gauss.uniforms.t.value = c2.texture; gauss.uniforms.eje.value.set(0, 1 / c1.height); pasar(gauss, c1);
      if (chico) { fin.uniforms.ao.value = 0; fin.uniforms.aire.value = 0; } pasar(fin, null); renderer.info.autoReset = auto;
    }
  };
}
