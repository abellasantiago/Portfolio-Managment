/* ==========================================================================
   Página: navegación, retrato, aptitudes y proyectos.
   El contenido está completo en el HTML; todo esto es mejora progresiva.
   ========================================================================== */
import { proyectos } from './proyectos.js';
import { aptitudes } from './aptitudes.js';

const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const raiz = document.documentElement, barra = $('.barra'), inicio = $('#inicio');
const menosMov = matchMedia('(prefers-reduced-motion: reduce)'), quieto = () => menosMov.matches;
const chico = innerWidth < 800 || (navigator.hardwareConcurrency || 8) <= 4, debug = new URLSearchParams(location.search).has('debug');

/* --- Dibujos 3D: se mueven solo mientras se ven. Si el equipo no llega, se quedan quietos ---------------- */
const dibujos = [];
function dibujo(canvas, crear, margen) {
  const d = { obra: null, visible: false, lentos: 0 }; dibujos.push(d);
  new IntersectionObserver(async (es, o) => {
    if (!es.some(e => e.isIntersecting)) return; o.disconnect();
    try { const obra = await crear(canvas, await import('./piezas.js')); obra.medir(); obra.cuadro(.016, true); d.obra = obra; canvas.classList.add('lista'); } catch (e) { console.warn('Un dibujo no pudo iniciar:', e); canvas.classList.add('sin-3d'); }
  }, { rootMargin: margen }).observe(canvas);
  new IntersectionObserver(es => { d.visible = es.at(-1).isIntersecting; }).observe(canvas);
  return d;
}
const mover = (dt, ms) => dibujos.forEach(d => {
  if (!d.obra || !d.visible || quieto() || d.lentos > 12) return;
  d.obra.cuadro(dt, false); d.lentos = ms > 90 ? d.lentos + 1 : 0; if (d.lentos > 12) d.obra.cuadro(.016, true);
});
const ANGOSTA = matchMedia('(max-width: 859px), (orientation: portrait)');
// El retrato es una imagen; con mouse, la reemplazan las piezas 3D, idénticas y ya armadas
if (debug || matchMedia('(hover: hover) and (pointer: fine)').matches && !quieto()) dibujo($('[data-retrato]'), async (c, { crearPiezas, retrato, tenir }) => {
  const r = await retrato('assets/img/santiago-abella-recorte.webp', { fino: 3 }), o = crearPiezas(c, { destinos: [r.fichas], colores: tenir(r), chico, vista: { fov: 20, z: 20, y: .56, ancho: 10.6, piso: -2.966, area: 6.5, m: { y: .55, z: 19, ancho: 5.3, piso: null }, usarM: () => ANGOSTA.matches } });
  if (debug) window.__h = o; return o;
}, '0px');
let estudio = 0, aMano = false;
const forma = dibujo($('[data-forma]'), async (c, { crearPiezas, figuras }) => { const o = crearPiezas(c, { ...figuras(), chico, gira: .22, espesor: .8, radio: .7, sombra: 0, vista: { fov: 28, z: 7.2, y: 0, area: 2.6 } }); o.elegir(estudio); return o; }, '60% 0px');

/* --- Educación: la figura cambia con el estudio que se mira --------------------------- */
const lista = $('[data-estudios]'), estudios = [...lista.children];
const verEstudio = i => { if (i === estudio) return; estudio = i; forma.obra?.elegir(i); if (forma.lentos > 12) forma.obra?.cuadro(.016, true); };
estudios.forEach((e, i) => e.addEventListener('pointerenter', p => { if (p.pointerType === 'mouse') { aMano = true; verEstudio(i); } }));
lista.addEventListener('pointerleave', () => { aMano = false; });
const estudioPorScroll = () => { if (aMano) return; const r = lista.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) verEstudio(Math.min(2, Math.max(0, Math.floor((innerHeight * .62 - r.top) / r.height * 3)))); };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') dibujos.forEach(d => { if (d.visible) d.obra?.mouse(e.clientX, e.clientY); }); }, { passive: true });
raiz.addEventListener('pointerleave', () => dibujos.forEach(d => d.obra?.mouse()));

const apts = aptitudes($('[data-aptitudes]'), $('[data-ordenar]'), quieto);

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
const secciones = $$('main > section[id]').slice(1), enlaces = $$('.menu a'); let activa = null, ultimoY = -1;
const bloques = [['inicio', 'cielo'], ['perfil', ''], ['educacion', 'manteca'], ['aptitudes', 'verde'], ['contacto', 'mandarina']].map(([id, c]) => [document.getElementById(id), c]);
function leerScroll() {
  if (scrollY === ultimoY) return; ultimoY = scrollY;
  barra.classList.toggle('sobre-papel', scrollY > 24);
  let sobre = ''; for (const [e, c] of bloques) if (e.getBoundingClientRect().top <= 40) sobre = c;
  if (barra.dataset.sobre !== sobre) barra.dataset.sobre = sobre;
  let s = null; for (const e of secciones) if (e.getBoundingClientRect().top <= innerHeight * .4) s = e;
  if (scrollY + innerHeight >= raiz.scrollHeight - 4) s = secciones.at(-1);
  if (s !== activa) { activa = s; enlaces.forEach(a => s && a.hash === '#' + s.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
  estudioPorScroll(); moverCv();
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
  const y = el === inicio || el.id === 'contenido' ? 0 : Math.max(0, el.getBoundingClientRect().top + scrollY + (el.matches('.seccion') ? parseFloat(getComputedStyle(el).paddingTop) - 112 : el.matches('.contacto') ? -64 : -96));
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
const medir = () => { ultimoY = -1; lugarCv = null; dibujos.forEach(d => { if (d.obra) { d.obra.medir(); d.obra.cuadro(.001, true); } }); fichas.medir(); apts.medir(); };
let antes = 0;
function bucle(ahora) {
  requestAnimationFrame(bucle);
  const ms = ahora - antes, dt = Math.min(.05, ms / 1000 || .016); antes = ahora; if (document.hidden) return;
  leerScroll(); fichas.cuadro(dt);
  if (!fichas.abierta) { mover(dt, ms); apts.cuadro(dt); }
}
addEventListener('resize', medir); document.fonts?.ready.then(medir);
requestAnimationFrame(bucle);

// al imprimir se despliega todo
addEventListener('beforeprint', () => $$('details').forEach(d => { d._antes = d.open; d.open = true; }));
addEventListener('afterprint', () => $$('details').forEach(d => { d.open = d._antes; }));
