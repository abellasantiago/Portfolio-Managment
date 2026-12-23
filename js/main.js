/* ==========================================================================
   Página: navegación, movimiento ligado al scroll, y escenas 3D.
   El contenido está completo en el HTML; todo esto es mejora progresiva.
   ========================================================================== */
import { panelShowroom } from './showroom.js';
import { celulas, abanico, lectura, planilla } from './visuales.js';

const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const raiz = document.documentElement, cuerpo = document.body, barra = $('.barra');
const menosMov = matchMedia('(prefers-reduced-motion: reduce)'), quieto = () => menosMov.matches;
// portada: la maqueta del barrio. edificio: Chaná I real, que se descarga al acercarse a Proyectos
let portada = null, edificio = null, lenis = null, vh = innerHeight;

/* --- Medidas ----------------------------------------------------------------- */
const inicio = $('#inicio'), nombre = $('h1', inicio), presenta = $('.presenta', inicio), ventana = $('[data-ventana]'), capa = $('.ventana-capa'), control = $('[data-showroom]'), pantallas = $('[data-pantallas]');
const secciones = ['perfil', 'experiencia', 'proyectos', 'educacion', 'aptitudes', 'contacto'].map(id => ({ id, el: document.getElementById(id) }));
const enlaces = $$('.menu a'), retrato = $('.retrato'), leer = $('[data-lectura]'), trabajos = $$('.trabajo'), linea = $('[data-linea]'), mosaico = $('.mosaico'), titulares = $$('.titular');
celulas(); abanico(); lectura(); planilla();
const zonas = [inicio, ventana, pantallas].map(el => ({ el, top: 0, alto: 0 })), [zI, zV, zP] = zonas;
let apila = false, anchoObra = 0, pieNombre = 0;
const medir = () => {
  vh = innerHeight;
  [...zonas, ...secciones].forEach(z => { const r = z.el.getBoundingClientRect(); z.top = r.top + scrollY; z.alto = r.height; });
  apila = getComputedStyle(trabajos[0]).position === 'sticky';
  portada?.medir(); edificio?.medir();
  const em = parseFloat(getComputedStyle(nombre).fontSize); pieNombre = nombre.offsetTop + nombre.offsetHeight; anchoObra = 0;
  portada?.encuadrar({ nombre: pieNombre + em * .1, em, hoja: Math.min(...[...presenta.firstElementChild.children].map(e => e.getBoundingClientRect().top)) - presenta.getBoundingClientRect().top });
};

/* --- Scroll -------------------------------------------------------------------- */
const panel = panelShowroom(control, $('[data-pista]'), () => edificio);
const suave = t => t * t * (3 - 2 * t), obra = $('[data-obra]'); let lista = 1e9;
let activa = null, enVentana = false, ve = '';
const poner = (el, k, v) => { v = v.toFixed(4); if (el['_' + k] !== v) { el['_' + k] = v; el.style.setProperty(k, v); } };
const mover = (el, t) => { if (el._t !== t) { el._t = t; el.style.transform = t; } };
const maqueta = $('.maqueta'), cielo = $('.cielo'), ver3d = (el, v) => { if (el._v !== v) { el._v = v; el.style.visibility = v ? '' : 'hidden'; } };
function leerScroll() {
  const y = scrollY, q = quieto();
  barra.classList.toggle('sobre-papel', y > zI.top + zI.alto - 64); barra.classList.toggle('de-dia', y > (q ? zI.alto - 64 : vh * .25));

  let s = null; for (const z of secciones) if (y + vh * .4 >= z.top) s = z;
  if (s !== activa) { activa = s; enlaces.forEach(a => s && a.hash === '#' + s.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }

  const veInicio = y < zI.top + zI.alto, veVentana = y + vh > zV.top && y < zV.top + zV.alto;
  ve = veVentana ? 'ventana' : veInicio ? 'inicio' : '';
  ver3d(maqueta, !!ve); ver3d(cielo, ve === 'inicio');   // tapados por el papel no se componen
  if (veVentana) {
    const p = q ? 1 : clamp((y + vh * .7 - zV.top) / (vh * 1.35));
    poner(ventana, '--abre', q ? 1 : clamp((y + vh * .45 - zV.top) / (vh * .45)));
    const ver = !edificio ? 0 : q ? 1 : clamp((p - .72) / .22); poner(ventana, '--ver', ver); capa.classList.toggle('fuera', ver < .05);
    if (innerWidth / vh < .85) edificio?.franja(64, control.offsetTop - 30);
    edificio?.avance(p);
  } else if (veInicio) {   // al bajar: se va el texto, la cámara sube y amanece
    const p = q ? 0 : clamp(y / zI.alto), dia = q ? 0 : suave(clamp((y / vh - .06) / .62)), va = q ? 1 : 1 - suave(clamp((y / vh - .02) / .3));
    portada?.avance(p, dia); poner(cielo, '--dia', dia); poner(presenta, 'opacity', va); poner(obra, 'opacity', va * clamp((performance.now() - lista) / 700)); poner(nombre, 'opacity', q ? 1 : 1 - suave(clamp((y / vh - .12) / .4)));
    inicio.classList.toggle('pasado', va < .02);
  }
  const dentro = veVentana && y > zV.top - vh * .5 && y < zV.top + zV.alto - vh * .5;
  if (dentro !== enVentana) { enVentana = dentro; if (!dentro) { panel.salir(); cuerpo.classList.remove('sobre-unidad'); } }

  if (y + vh > zP.top && y < zP.top + zP.alto) {
    poner(pantallas, '--p', q ? 1 : 1 - Math.pow(1 - clamp((y + vh * .75 - zP.top) / (vh * .95)), 2));
    poner(pantallas, '--s', q ? 0 : clamp((y - zP.top - vh * .1) / (zP.alto - vh * 1.15)));
  }
  if (!q) movimiento();
}

/* Cuánto entró un elemento: 0 cuando asoma abajo, 1 cuando su borde llega a la altura «hasta». */
const entrada = (el, desde = 1, hasta = .45) => { const t = el.getBoundingClientRect().top / vh; return t > 1.4 || t < -2 ? (t < 0 ? 1 : 0) : clamp((desde - t) / (desde - hasta)); };
function movimiento() {
  titulares.forEach(t => poner(t, '--w', entrada(t, 1, .32)));
  poner(leer, '--l', entrada(leer, .82, .22)); poner(retrato, '--l', entrada(retrato, 1, .1));
  trabajos.forEach((t, i) => { poner(t, '--e', entrada(t, 1, .2)); if (apila && trabajos[i + 1]) poner(t, '--c', entrada(trabajos[i + 1], 1, .18)); });
  poner(linea, '--l', entrada(linea, .9, .45)); poner(mosaico, '--l', entrada(mosaico, .85, .2));
}

/* --- Navegación ------------------------------------------------------------------- */
const btMenu = $('.abrir-menu'), menuAbierto = v => { raiz.classList.toggle('con-menu', v); btMenu.setAttribute('aria-expanded', String(v)); btMenu.textContent = v ? 'Cerrar' : 'Menú'; };
btMenu.addEventListener('click', () => menuAbierto(!raiz.classList.contains('con-menu')));
addEventListener('keydown', e => { if (e.key === 'Escape' && raiz.classList.contains('con-menu')) { menuAbierto(false); btMenu.focus(); } });
document.addEventListener('click', e => {
  if (!e.target.closest('.barra')) menuAbierto(false);
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const el = document.getElementById(a.hash.slice(1)); if (!el) return;
  e.preventDefault(); menuAbierto(false); history.replaceState(null, '', a.hash);
  const linea = el.matches('.seccion') ? parseFloat(getComputedStyle(el).paddingTop) : 0;
  const y = el === inicio ? 0 : Math.max(0, el.getBoundingClientRect().top + scrollY + linea - (el.matches('.contacto') ? 0 : el.matches('.seccion') ? 64 : 100));
  if (lenis) lenis.scrollTo(y, { duration: clamp(Math.abs(y - scrollY) / vh * .28, .8, 1.8), easing: t => 1 - Math.pow(1 - t, 4), force: true });
  else scrollTo({ top: y, behavior: 'instant' });
  const foco = el.id === 'contenido' ? el : el.querySelector('h1,h2,h3');
  if (foco && (e.detail === 0 || el.id === 'contenido')) { foco.tabIndex = -1; foco.focus({ preventScroll: true }); }
});

/* --- Contacto ---------------------------------------------------------------------------- */
$$('[data-copiar]').forEach(b => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copiar); b.textContent = 'Email copiado'; } catch { b.textContent = 'No se pudo copiar'; }
  setTimeout(() => { b.textContent = 'Copiar email'; }, 2200);
}));

/* --- Puntero: girar el edificio y elegir unidades ------------------------------------------- */
// en la portada: el cursor ilumina el nombre, un toque abre un anillo de luces y Chaná I lleva a su proyecto
const enCiudad = e => ve === 'inicio' && scrollY < vh * .3 && e.target.closest?.('#inicio') && !e.target.closest('a');
function alumbrar(x, y) { if (ve !== 'inicio' || quieto()) return; poner(nombre, '--lx', x - nombre.offsetLeft); poner(nombre, '--ly', y - nombre.offsetTop); }
inicio.addEventListener('click', e => { if (!portada || !enCiudad(e)) return; portada.mouse(e.clientX, e.clientY); if (portada.sobreChana()) obra.click(); else if (!quieto()) portada.onda(e.clientX, e.clientY); });
const libre = t => !!t.closest?.('.ventana-fija') && !t.closest('.control');
let arrastre = null;
addEventListener('pointermove', e => {
  const raton = e.pointerType === 'mouse';
  if (raton) { portada?.mouse(e.clientX, e.clientY); alumbrar(e.clientX, e.clientY); cuerpo.classList.toggle('sobre-chana', !!enCiudad(e) && !!portada?.sobreChana()); edificio?.mouse(e.clientX, e.clientY); }
  if (raton && !quieto()) { poner(pantallas, '--mx', e.clientX / innerWidth - .5); poner(pantallas, '--my', e.clientY / vh - .5); }
  if (arrastre) {
    const dx = e.clientX - arrastre.x; arrastre.x = e.clientX; arrastre.total += Math.abs(dx);
    if (arrastre.total > 5) { edificio?.girar(-dx * .0062); panel.girado(); }
  } else if (enVentana && raton && edificio) {
    const u = libre(e.target) ? edificio.pasar() : (edificio.soltar(), null);
    cuerpo.classList.toggle('sobre-unidad', !!u); panel.asomar(u);
  }
}, { passive: true });
addEventListener('pointerdown', e => { if (e.button || !enVentana || !libre(e.target)) return; arrastre = { x: e.clientX, total: 0 }; cuerpo.classList.add('arrastrando'); });
const fin = e => {
  if (!arrastre) return;
  const toque = arrastre.total <= 5 && e.type === 'pointerup'; arrastre = null; cuerpo.classList.remove('arrastrando');
  if (toque && edificio) { edificio.mouse(e.clientX, e.clientY); const u = edificio.pasar(); if (u) panel.elegir(u.c); edificio.soltar(); }
};
addEventListener('pointerup', fin); addEventListener('pointercancel', fin);

/* --- De noche: se apaga el sol y se encienden las unidades ------------------------------------ */
$('[data-noche]').addEventListener('click', e => {
  const v = e.currentTarget.getAttribute('aria-checked') !== 'true';
  e.currentTarget.setAttribute('aria-checked', String(v)); ventana.classList.toggle('noche', v); edificio?.noche(v);
});

/* --- Bucle y arranque --------------------------------------------------------------------------- */
let antes = 0, ultima = '';
/* La etiqueta sigue al edificio y el cielo, al horizonte. */
function ubicarObra() { const [x, y] = portada.punto(); mover(obra, `translate(${Math.min(x, innerWidth - (anchoObra ||= obra.offsetWidth) - 12).toFixed(1)}px, ${y.toFixed(1)}px)`); obra.classList.toggle('apretada', y - 84 < pieNombre);   // sin lugar entre el nombre y el edificio, la etiqueta no va
  mover(cielo, `translateY(calc(${Math.max(0, portada.horizonte()).toFixed(1)}px - 100%))`); }
function bucle(ahora) {
  requestAnimationFrame(bucle);
  const dt = Math.min(.05, (ahora - antes) / 1000 || .016); antes = ahora;
  if (document.hidden) return;
  lenis?.raf(ahora);
  leerScroll();
  const e = ve === 'ventana' ? edificio : ve === 'inicio' ? portada : null;
  if (e && e.cuadro(dt, quieto(), ve !== ultima)) { ultima = ve; if (portada.fluidez(dt)) ultima = ''; if (e === portada) ubicarObra(); }
}
$('.ventana-fija').classList.add('arrastrable');
medir(); leerScroll();
addEventListener('resize', medir); new ResizeObserver(medir).observe($('main')); document.fonts?.ready.then(medir);
requestAnimationFrame(bucle);
if (!quieto()) import('lenis').then(({ default: Lenis }) => { lenis = new Lenis({ lerp: .12 }); }).catch(() => {});

const chico = innerWidth < 800 || (navigator.hardwareConcurrency || 8) <= 4, debug = new URLSearchParams(location.search).has('debug');
(async () => {
  try {
    const { crearEscena } = await import('./escena.js');
    const e = await crearEscena($('.maqueta'), { chico });
    if (quieto() || scrollY > vh * .5) e.saltarIntro();
    portada = e; lista = quieto() ? 0 : performance.now() + 1800; medir(); leerScroll(); raiz.classList.add('con-escena');
  } catch (err) { console.error('La escena 3D no pudo iniciar:', err); raiz.classList.add('sin-escena'); return; }
  const aviso = $('[data-cargando]');
  const cargar = async () => {
    try {
      const { crearEdificio } = await import('./edificio.js');
      const e = await crearEdificio(portada.renderer, { chico, avance: v => { aviso.textContent = `Cargando el edificio, ${Math.round(v * 100)} %`; } });
      e.medir(); e.noche(ventana.classList.contains('noche')); edificio = e; ultima = ''; panel.pintar(); ventana.classList.add('lista'); aviso.textContent = '';
      if (debug) window.__e = e;
    } catch (err) { console.error('El edificio no pudo cargarse:', err); aviso.textContent = 'No se pudo cargar la demo. El showroom completo está en el botón de arriba.'; }
  };
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); cargar(); } }, { rootMargin: '250% 0px' }).observe(ventana);
})();
