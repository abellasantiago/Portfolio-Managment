/* Base del sitio: contenido, menú, demos y scroll suavizado. */
import { PLANTILLAS, FICHAS, CV } from './contenido.js';
import { proyectos } from './proyectos.js';
export const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, suave = t => (t = clamp(t), t * t * (3 - 2 * t));
export const SECCIONES = [['perfil', 'Perfil'], ['experiencia', 'Experiencia'], ['proyectos', 'Proyectos'], ['educacion', 'Educación'], ['aptitudes', 'Aptitudes'], ['contacto', 'Contacto']];
const mov = matchMedia('(prefers-reduced-motion: reduce)'); export const quieto = () => mov.matches;
export const chico = matchMedia('(max-width: 799px)').matches, raiz = document.documentElement;

$$('[data-c]').forEach(e => { e.innerHTML = PLANTILLAS[e.dataset.c](); });
document.body.insertAdjacentHTML('beforeend', FICHAS);
$('[data-barra]')?.insertAdjacentHTML('beforeend', `<a class="marca" href="#inicio">Santiago Abella</a><nav class="menu" aria-label="Principal">${SECCIONES.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</nav><a class="cv" href="${CV}" download>Descargar CV</a>`);

const opciones = new URLSearchParams(location.search);
if (opciones.has('captura')) document.head.insertAdjacentHTML('beforeend', '<style>*, *::before, *::after { transition: none !important; } html { scroll-behavior: auto !important; }</style>');   // para sacar capturas

/* Demos reales de Proyectos */
export const demos = $('[data-proyecto]') ? proyectos({ quieto, chico, alAbrir() { raiz.style.overflow = 'hidden'; }, alCerrar() { raiz.style.overflow = ''; } }) : null;
export const abrirDemo = id => $(`[data-abrir="ficha-${id}"]`).click();

/* Puntero suavizado, de -1 a 1 */
export const puntero = { x: 0, y: 0, sx: 0, sy: 0, px: -1, py: -1 };
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; puntero.px = e.clientX; puntero.py = e.clientY; puntero.x = e.clientX / innerWidth * 2 - 1; puntero.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });

/** Posición de lectura: 0 en la portada, 1 al llegar a la primera sección, y así. Con decimales entre una y otra.
    Un resorte amortiguado sigue al scroll: arranca y frena sin tirones. `inercia` es lo que tarda en alcanzarlo, en segundos. */
export function lectura(ids = ['inicio', ...SECCIONES.map(s => s[0])], inercia = .2) {
  const els = ids.map(i => document.getElementById(i)); let y = scrollY, vel = 0;
  return dt => {
    if (quieto()) { y = scrollY; vel = 0; } else { const w = 2 / inercia, x = w * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), d = y - scrollY, q = (vel + w * d) * dt; vel = (vel - w * q) * e; y = scrollY + (d + q) * e; if (Math.abs(y - scrollY) < .05 && Math.abs(vel) < 1) { y = scrollY; vel = 0; } }
    const tops = els.map(e => e.offsetTop); let i = 0; while (i < tops.length - 1 && y >= tops[i + 1]) i++;
    const fin = i < tops.length - 1 ? tops[i + 1] : raiz.scrollHeight - innerHeight, f = clamp((y - tops[i]) / Math.max(1, fin - tops[i]));
    return { i, f, y, vel };
  };
}

/** Menú: marca la sección que se está leyendo. */
const enlaces = $$('.menu a'); let activa = '';
export const marcar = id => { if (id === activa) return; activa = id; raiz.dataset.seccion = id; enlaces.forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); };

/** Bucle único. Con una ficha abierta, el mundo de atrás se detiene. */
export function bucle(f) {
  let antes = performance.now();
  /* Costo real de un cuadro, incluida la GPU: en la consola, __costo() */
  window.__f = f; window.__costo = (veces = 20) => { const c = $('.mundo'), gl = c.getContext('webgl2'), px = new Uint8Array(4); f(.016, performance.now() / 1000); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t0 = performance.now(); for (let i = 0; i < veces; i++) { f(.016, performance.now() / 1000); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); } return `${((performance.now() - t0) / veces).toFixed(1)} ms por cuadro, ${c.width}x${c.height}`; };
  const paso = t => { requestAnimationFrame(paso); const dt = Math.min(.05, (t - antes) / 1000 || .016); antes = t; if (document.hidden) return; puntero.sx = lerp(puntero.sx, quieto() ? 0 : puntero.x, 1 - Math.exp(-dt * 5)); puntero.sy = lerp(puntero.sy, quieto() ? 0 : puntero.y, 1 - Math.exp(-dt * 5)); demos?.cuadro(dt); if (!demos?.abierta) f(dt, t / 1000); };
  requestAnimationFrame(paso); addEventListener('resize', () => demos?.medir());
}
export const listo = () => { raiz.classList.add('listo'); window.__listo = Math.round(performance.now()); };
export const fallo = e => { console.error('El sitio queda sin 3D:', e); raiz.classList.add('listo', 'sin-3d'); };
