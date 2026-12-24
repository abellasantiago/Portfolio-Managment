/* ==========================================================================
   Página: navegación, pared de lamas, luz del cursor y proyectos.
   El contenido está completo en el HTML; todo esto es mejora progresiva.
   ========================================================================== */
import { proyectos } from '../../js/proyectos.js';

const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const raiz = document.documentElement, barra = $('.barra'), inicio = $('#inicio');
const menosMov = matchMedia('(prefers-reduced-motion: reduce)'), quieto = () => menosMov.matches;
const chico = innerWidth < 800 || (navigator.hardwareConcurrency || 8) <= 4, debug = new URLSearchParams(location.search).has('debug');

/* --- Lamas: una sola escena fija detrás de la página, que toma otra forma en cada sección ------------- */
const lienzo = $('[data-lamas]'), aptitudes = $('#aptitudes'), areas = $$('[data-figura]'), alta = matchMedia('(min-height: 641px)'); let lamas = null, lentos = 0, area = -1;
import('./lamas.js').then(({ crearLamas }) => { const l = crearLamas(lienzo, { chico }); l.medir(); l.cuadro(.016, true); lamas = l; lienzo.classList.add('lista'); tablero(); ultimoY = -1; }).catch(e => console.warn('La página queda sin 3D:', e));
// sección, qué forma toma, cuánto se ve detrás del texto y a qué altura de la ventana cambia
const FORMAS = [['perfil', 'campo', 1, .72], ['experiencia', 'campo', .38, .6], ['proyectos', 'campo', .22, .6], ['educacion', 'anillo', .42, .7], ['aptitudes', 'gestion', 1, .3], ['contacto', 'muro', 1, .75]].map(([id, ...r]) => [document.getElementById(id), ...r]);
/* Aptitudes: con 3D, la sección queda fija y cada tramo de scroll muestra un área */
const vivo = () => aptitudes.classList.contains('vivo');
function tablero() { aptitudes.classList.toggle('vivo', !!lamas && alta.matches); area = -1; }
function elegirArea() {
  const r = aptitudes.getBoundingClientRect(), n = Math.min(areas.length - 1, Math.max(0, Math.floor(-r.top / (r.height - innerHeight) * areas.length)));
  if (n !== area) { area = n; areas.forEach((a, i) => { a.classList.toggle('activa', i === n); $('button', a).setAttribute('aria-current', String(i === n)); }); } return areas[n].dataset.figura;
}
areas.forEach((a, i) => {
  const h = $('h3', a), b = document.createElement('button'); b.type = 'button'; b.append(...h.childNodes); h.append(b);
  b.addEventListener('click', () => { if (!vivo()) return; const r = aptitudes.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * (i + .5) / areas.length, behavior: quieto() ? 'instant' : 'smooth' }); });
});
function formaPorScroll() {
  let f = ['muro', 1]; for (const [e, forma, ve, a] of FORMAS) if (e.getBoundingClientRect().top <= innerHeight * a) f = [forma, ve, e];
  if (f[2] === aptitudes) f = vivo() ? [elegirArea(), 1] : ['anillo', .3];
  if (!lamas) return; lamas.bajar(Math.max(0, FORMAS[0][0].getBoundingClientRect().top * .8 + innerHeight * .08)); lienzo.style.opacity = f[1];
  if (lamas.formar(f[0], !!f[2] && f[0] === 'muro') && (quieto() || lentos > 20)) lamas.cuadro(.016, true);
}
function moverLamas(dt, ms) {
  if (!lamas || quieto() || lentos > 20) return;
  lamas.cuadro(dt, false); lentos = ms > 90 ? lentos + 1 : 0; if (lentos > 20) lamas.cuadro(.016, true);   // si el equipo no llega, queda quieta
}

/* --- El retrato se mueve apenas y recibe la luz del lado del cursor ------------------------------------------------ */
const retrato = $('.retrato');
inicio.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !quieto()) { retrato.style.setProperty('--gx', (e.clientX / innerWidth - .5).toFixed(3)); retrato.style.setProperty('--gy', (e.clientY / innerHeight - .5).toFixed(3)); } }, { passive: true });

/* --- La luz del cursor: la misma idea, en los paneles --------------------------------------- */
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return; lamas?.mouse(e.clientX, e.clientY);
  const p = e.target.closest?.('.con-luz'); if (p) { const r = p.getBoundingClientRect(); p.style.setProperty('--x', `${e.clientX - r.left}px`); p.style.setProperty('--y', `${e.clientY - r.top}px`); }
}, { passive: true });
raiz.addEventListener('pointerleave', () => lamas?.mouse());

/* --- El CV: un solo botón. Al llegar arriba, el de la portada viaja hasta su lugar en la barra ------------ */
const cvPortada = $('.presenta .boton'), cvBarra = $('.barra .boton'), contactarme = cvPortada.nextElementSibling; let lugarCv = null;
function moverCv() {
  if (!lugarCv) { cvBarra.style.transform = ''; lugarCv = cvBarra.getBoundingClientRect(); }
  const o = cvPortada.getBoundingClientRect(), d = lugarCv, tramo = quieto() ? 1 : 170;
  const t = Math.min(1, Math.max(0, 1 - (o.top - d.top) / tramo)), s = t * t * (3 - 2 * t), en = t > 0;
  if (raiz.classList.contains('cv-en-barra') !== en) {
    const foco = document.activeElement; raiz.classList.toggle('cv-en-barra', en);
    if (foco === cvPortada || foco === cvBarra) (en ? cvBarra : cvPortada).focus({ preventScroll: true });
  }
  const x = (o.left + o.width / 2 - d.left - d.width / 2) * (1 - s), y = Math.max(0, o.top + o.height / 2 - d.top - d.height / 2) * (t < 1 ? 1 : 0);
  cvBarra.style.transform = en && t < 1 ? `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(1 + (o.height / d.height - 1) * (1 - s)).toFixed(3)})` : '';
  // en el celular están en la misma fila: «Contactarme» se corre para dejarlo pasar
  contactarme.style.opacity = Math.abs(contactarme.getBoundingClientRect().top - o.top) < 4 ? Math.max(0, 1 - t * 5).toFixed(2) : '';
}

/* --- Scroll ----------------------------------------------------------------------------- */
const secciones = $$('main section[id]').slice(1), enlaces = $$('.menu a'); let activa = null, ultimoY = -1;
function leerScroll() {
  if (scrollY === ultimoY) return; ultimoY = scrollY;
  barra.classList.toggle('sobre-papel', scrollY > 24);
  let s = null; for (const e of secciones) if (e.getBoundingClientRect().top <= innerHeight * .4) s = e;
  if (scrollY + innerHeight >= raiz.scrollHeight - 4) s = secciones.at(-1);
  if (s !== activa) { activa = s; enlaces.forEach(a => s && a.hash === '#' + s.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
  moverCv(); formaPorScroll();
}

/* --- Navegación ------------------------------------------------------------------------------ */
const btMenu = $('.abrir-menu'), menuAbierto = v => { raiz.classList.toggle('con-menu', v); btMenu.setAttribute('aria-expanded', String(v)); btMenu.textContent = v ? 'Cerrar' : 'Menú'; };
btMenu.addEventListener('click', () => menuAbierto(!raiz.classList.contains('con-menu')));
addEventListener('keydown', e => { if (e.key === 'Escape' && raiz.classList.contains('con-menu')) { menuAbierto(false); btMenu.focus(); } });
document.addEventListener('click', e => {
  if (!e.target.closest('.barra')) menuAbierto(false);
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const el = document.getElementById(a.hash.slice(1)); if (!el) return;
  e.preventDefault(); menuAbierto(false); history.replaceState(null, '', a.hash);
  const y = el === inicio || el.id === 'contenido' ? 0 : Math.max(0, el.getBoundingClientRect().top + scrollY + (el.matches('.vivo') ? 0 : el.matches('.seccion') ? parseFloat(getComputedStyle(el).paddingTop) - 112 : el.matches('.contacto') ? -64 : -96));
  scrollTo({ top: y, behavior: quieto() ? 'instant' : 'smooth' });
  const foco = el.id === 'contenido' ? el : el.querySelector('h1,h2,h3');
  if (foco && (e.detail === 0 || el.id === 'contenido')) { foco.tabIndex = -1; foco.focus({ preventScroll: true }); }
});

/* --- Contacto ----------------------------------------------------------------------------------- */
$$('[data-copiar]').forEach(b => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copiar); b.textContent = 'Email copiado'; } catch { b.textContent = 'No se pudo copiar'; }
  setTimeout(() => { b.textContent = 'Copiar email'; }, 2200);
}));

/* --- Proyectos: con una ficha abierta, la página de atrás queda quieta -------------------------------- */
const fichas = proyectos({
  quieto, chico, debug,
  alAbrir() { const b = innerWidth - raiz.clientWidth; raiz.style.overflow = 'hidden'; if (b) raiz.style.paddingRight = `${b}px`; },
  alCerrar() { raiz.style.overflow = raiz.style.paddingRight = ''; }
});

/* --- Bucle ------------------------------------------------------------------------------------------ */
const medir = () => { ultimoY = -1; lugarCv = null; tablero(); if (lamas) { lamas.medir(); lamas.cuadro(.001, true); } fichas.medir(); };
let antes = 0;
function bucle(ahora) {
  requestAnimationFrame(bucle);
  const ms = ahora - antes, dt = Math.min(.05, ms / 1000 || .016); antes = ahora; if (document.hidden) return;
  leerScroll(); fichas.cuadro(dt);
  if (!fichas.abierta) moverLamas(dt, ms);
}
addEventListener('resize', medir); document.fonts?.ready.then(medir);
requestAnimationFrame(bucle);

// al imprimir se despliega todo
addEventListener('beforeprint', () => $$('details').forEach(d => { d._antes = d.open; d.open = true; }));
addEventListener('afterprint', () => $$('details').forEach(d => { d.open = d._antes; }));
