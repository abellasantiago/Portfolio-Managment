/* Lo común a las cinco propuestas: contenido, menú, demos, selector y scroll suavizado. */
import { PLANTILLAS, FICHAS, CV } from './contenido.js';
import { proyectos } from './proyectos.js';
export const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, suave = t => (t = clamp(t), t * t * (3 - 2 * t));
export const SECCIONES = [['perfil', 'Perfil'], ['experiencia', 'Experiencia'], ['proyectos', 'Proyectos'], ['educacion', 'Educación'], ['aptitudes', 'Aptitudes'], ['contacto', 'Contacto']];
const mov = matchMedia('(prefers-reduced-motion: reduce)'); export const quieto = () => mov.matches;
export const chico = matchMedia('(max-width: 799px)').matches, raiz = document.documentElement;
const PROPUESTAS = [['1-un-dia', 'Un día'], ['2-la-sala', 'La sala'], ['3-vidrio', 'Vidrio'], ['4-la-oficina', 'La oficina'], ['5-orbita', 'Órbita']];

$$('[data-c]').forEach(e => { e.innerHTML = PLANTILLAS[e.dataset.c](); });
document.body.insertAdjacentHTML('beforeend', FICHAS);
$('[data-barra]')?.insertAdjacentHTML('beforeend', `<a class="marca" href="#inicio">Santiago Abella</a><nav class="menu" aria-label="Principal">${SECCIONES.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</nav><a class="cv" href="${CV}" download>Descargar CV</a>`);

const n = PROPUESTAS.findIndex(p => location.pathname.includes(p[0]));
const opciones = new URLSearchParams(location.search);
if (opciones.has('captura')) document.head.insertAdjacentHTML('beforeend', '<style>*, *::before, *::after { transition: none !important; } html { scroll-behavior: auto !important; }</style>');   // para sacar capturas
if (n >= 0 && !opciones.has('limpio') && !opciones.has('captura')) {
  const ir = d => `../${PROPUESTAS[(n + d + 5) % 5][0]}/`;
  document.body.insertAdjacentHTML('beforeend', `<nav class="selector" aria-label="Propuestas"><a href="${ir(-1)}" aria-label="Propuesta anterior"><svg viewBox="0 0 12 12"><path d="M8 1L3 6l5 5"/></svg></a><a class="selector-todas" href="../">${n + 1} de 5, ${PROPUESTAS[n][1]}</a><a href="${ir(1)}" aria-label="Propuesta siguiente"><svg viewBox="0 0 12 12"><path d="M4 1l5 5-5 5"/></svg></a></nav>`);
}

/* Demos reales de Proyectos */
export const demos = $('[data-proyecto]') ? proyectos({ quieto, chico, alAbrir() { raiz.style.overflow = 'hidden'; }, alCerrar() { raiz.style.overflow = ''; } }) : null;
export const abrirDemo = id => $(`[data-abrir="ficha-${id}"]`).click();

/* Puntero suavizado, de -1 a 1 */
export const puntero = { x: 0, y: 0, sx: 0, sy: 0, px: -1, py: -1 };
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; puntero.px = e.clientX; puntero.py = e.clientY; puntero.x = e.clientX / innerWidth * 2 - 1; puntero.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });

/** Posición de lectura: 0 en la portada, 1 al llegar a la primera sección, y así. Con decimales entre una y otra. */
export function lectura(ids = ['inicio', ...SECCIONES.map(s => s[0])], ritmo = 9) {
  const els = ids.map(i => document.getElementById(i)); let y = scrollY;
  return dt => {
    y = quieto() ? scrollY : lerp(y, scrollY, 1 - Math.exp(-dt * ritmo)); if (Math.abs(y - scrollY) < .3) y = scrollY;
    const tops = els.map(e => e.offsetTop); let i = 0; while (i < tops.length - 1 && y >= tops[i + 1]) i++;
    const fin = i < tops.length - 1 ? tops[i + 1] : raiz.scrollHeight - innerHeight, largo = Math.max(1, fin - tops[i]);
    return { i, f: clamp((y - tops[i]) / largo), v: Math.min(tops.length - 1, i + (i < tops.length - 1 ? clamp((y - tops[i]) / largo) : 0)), y };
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
export const fallo = e => { console.error('La propuesta queda sin 3D:', e); raiz.classList.add('listo', 'sin-3d'); };
