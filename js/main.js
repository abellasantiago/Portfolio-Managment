/* ==========================================================================
   Página: navegación, dibujos y proyectos.
   El contenido está completo en el HTML; todo esto es mejora progresiva.
   ========================================================================== */
import { proyectos } from './proyectos.js';
import { aptitudes } from './aptitudes.js';

const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const raiz = document.documentElement, barra = $('.barra'), inicio = $('#inicio');
const menosMov = matchMedia('(prefers-reduced-motion: reduce)'), quieto = () => menosMov.matches;
const chico = innerWidth < 800 || (navigator.hardwareConcurrency || 8) <= 4, debug = new URLSearchParams(location.search).has('debug');
let lenis = null;

/* --- Dibujos: cada uno se mueve solo mientras se ve ------------------------------- */
const dibujos = [];
function dibujo(canvas, crear) {
  const d = { canvas, obra: null, visible: false, sucio: true }; dibujos.push(d);
  const iniciar = async () => { try { d.obra = await crear(canvas); d.obra.medir(); d.obra.cuadro(.016, quieto()); canvas.classList.add('lista'); } catch (e) { console.warn('Un dibujo no pudo iniciar:', e); canvas.classList.add('sin-3d'); } };
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); iniciar(); } }, { rootMargin: '60% 0px' }).observe(canvas);
  new IntersectionObserver(es => { d.visible = es.at(-1).isIntersecting; }).observe(canvas);
  return d;
}
const piezas = () => import('./piezas.js');
const portada = dibujo($('[data-retrato]'), async c => {
  const { crearPiezas, retrato, tenir } = await piezas(), r = await retrato($('.perfil img').src, { fino: 3 });
  const o = crearPiezas(c, { destinos: [r.fichas], colores: tenir(r), chico, vista: { fov: 20, z: 20, y: .56, area: 6.5, nube: 7, m: { y: .55, z: 19, ancho: 5.3 } } }); if (quieto() || scrollY > innerHeight * .5) o.cuadro(.016, true); if (debug) window.__h = o; return o;
});
const forma = dibujo($('[data-forma]'), async c => { const { crearPiezas, figuras } = await piezas(), o = crearPiezas(c, { ...figuras(), chico, gira: .22, espesor: .8, radio: .7, sombra: 0, vista: { fov: 28, z: 7.2, y: 0, area: 2.6, nube: 2.6 } }); o.elegir(estudio); return o; });
const apts = aptitudes($('[data-aptitudes]'), $('[data-ordenar]'), quieto);

/* --- Perfil: el texto se va encendiendo con el scroll ------------------------------------ */
const lecturas = $$('[data-lectura]');
lecturas.forEach(p => { let n = 0; [...p.childNodes].forEach(q => { if (q.nodeType !== 3) { q.style.setProperty('--i', n++); return; } const f = document.createDocumentFragment(); q.textContent.split(/(\s+)/).forEach(t => { if (!t.trim()) { f.append(t); return; } const s = document.createElement('span'); s.textContent = t; s.style.setProperty('--i', n++); f.append(s); }); q.replaceWith(f); }); p.style.setProperty('--n', n); });
const leer = () => lecturas.forEach(p => { const r = p.getBoundingClientRect(); p.style.setProperty('--l', quieto() ? 1 : clamp((innerHeight * .88 - r.top) / (r.height + innerHeight * .28)).toFixed(3)); });

/* --- Educación: la forma cambia con el estudio que se mira --------------------------- */
const lista = $('[data-estudios]'), estudios = [...lista.children]; let estudio = 0, aMano = false;
const verEstudio = i => { if (i !== estudio || !estudios[i].classList.contains('activo')) { estudio = i; estudios.forEach((e, k) => e.classList.toggle('activo', k === i)); } forma.obra?.elegir(i); forma.sucio = true; };
estudios.forEach((e, i) => e.addEventListener('pointerenter', p => { if (p.pointerType === 'mouse') { aMano = true; verEstudio(i); } }));
lista.addEventListener('pointerleave', () => { aMano = false; });
const estudioPorScroll = () => { if (aMano) return; const r = lista.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) verEstudio(clamp(Math.floor((innerHeight * .62 - r.top) / r.height * 3), 0, 2)); };

/* --- Scroll ----------------------------------------------------------------------------- */
const secciones = ['perfil', 'experiencia', 'proyectos', 'educacion', 'aptitudes', 'contacto'].map(id => document.getElementById(id)), enlaces = $$('.menu a');
const bloques = [['inicio', 'cielo'], ['perfil', ''], ['educacion', 'manteca'], ['aptitudes', 'verde'], ['contacto', 'mandarina']].map(([id, c]) => [document.getElementById(id), c]);
let activa = null, ultimoY = -1;
function leerScroll() {
  if (scrollY === ultimoY) return; ultimoY = scrollY;
  barra.classList.toggle('sobre-papel', scrollY > 24);
  let sobre = ''; for (const [e, c] of bloques) if (e.getBoundingClientRect().top <= 40) sobre = c;
  if (barra.dataset.sobre !== sobre) barra.dataset.sobre = sobre;
  let s = null; for (const e of secciones) if (e.getBoundingClientRect().top <= innerHeight * .4) s = e;
  if (scrollY + innerHeight >= raiz.scrollHeight - 4) s = secciones.at(-1);
  if (s !== activa) { activa = s; enlaces.forEach(a => s && a.hash === '#' + s.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
  estudioPorScroll(); leer(); portada.obra?.soltar(quieto() ? 0 : clamp(scrollY / inicio.offsetHeight * 1.15 - .08));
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
  if (lenis) lenis.scrollTo(y, { duration: clamp(Math.abs(y - scrollY) / innerHeight * .28, .8, 1.6), easing: t => 1 - Math.pow(1 - t, 4), force: true });
  else scrollTo({ top: y, behavior: 'instant' });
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
  alAbrir() { lenis?.stop(); const b = innerWidth - raiz.clientWidth; raiz.style.overflow = 'hidden'; if (b) raiz.style.paddingRight = `${b}px`; },
  alCerrar() { raiz.style.overflow = raiz.style.paddingRight = ''; lenis?.start(); }
});

/* --- Bucle ------------------------------------------------------------------------------------------ */
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; if (portada.visible) portada.obra?.mouse(e.clientX, e.clientY); if (forma.visible) forma.obra?.mouse(e.clientX, e.clientY); }, { passive: true });
raiz.addEventListener('pointerleave', () => dibujos.forEach(d => d.obra?.mouse?.()));
const medir = () => { ultimoY = -1; dibujos.forEach(d => { if (d.obra) { d.obra.medir(); d.obra.cuadro(.001, quieto()); } }); fichas.medir(); apts.medir(); };
let antes = 0;
function bucle(ahora) {
  requestAnimationFrame(bucle);
  const dt = Math.min(.05, (ahora - antes) / 1000 || .016); antes = ahora; if (document.hidden) return;
  lenis?.raf(ahora); leerScroll();
  if (!fichas.abierta) for (const d of dibujos) if (d.obra && d.visible && !(quieto() && !d.sucio)) { d.obra.cuadro(dt, quieto()); d.sucio = false; }
  fichas.cuadro(dt); if (!fichas.abierta) apts.cuadro(dt);
}
addEventListener('resize', medir); document.fonts?.ready.then(medir);
verEstudio(0); requestAnimationFrame(bucle);
if (!quieto()) import('lenis').then(({ default: Lenis }) => { lenis = new Lenis({ lerp: .12 }); if (fichas.abierta) lenis.stop(); }).catch(() => {});

// al imprimir se despliega todo
addEventListener('beforeprint', () => $$('details').forEach(d => { d._antes = d.open; d.open = true; }));
addEventListener('afterprint', () => $$('details').forEach(d => { d.open = d._antes; }));
