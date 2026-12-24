/* Contenido, scroll suave, cursor y utilidades. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
export { PERFIL, RESUMEN, TRABAJOS, ESTUDIOS, APTITUDES, MAIL } from './contenido.js';
gsap.registerPlugin(ScrollTrigger, SplitText);
export { gsap, ScrollTrigger, SplitText };

const A = 'assets/';
export const IMG = {
  retrato: A + 'img/santiago-abella-recorte.webp', escritorio: A + 'img/proyectos/sitio-escritorio.webp', telefono: A + 'img/proyectos/sitio-telefono.webp',
  chana: A + 'img/chana.jpg', noche: A + 'img/proyectos/chana-noche.jpg', obras: ['cajal', 'haedo', 'italia', 'rodona'].map(n => `${A}img/obras/${n}.webp`)
};
export const CV = A + 'CV_Santiago_Abella.pdf', LINKEDIN = 'https://www.linkedin.com/in/santiagoabella/', TEL = '+598 94 388 662';
export const PROYECTOS = [
  { id: 'showroom', nombre: 'Showroom 3D', bajada: 'Un recorrido 3D para vender un edificio antes de construirlo.', accion: 'Abrir el showroom', url: 'https://claude.ai/artifact/CGgKzezBeTm1ifcuuZnQts', tecnica: 'Three.js, WebGL y datos abiertos',
    items: ['Armé el modelo a partir de los planos del proyecto ejecutivo, con sus 35 unidades amuebladas.', 'Cada unidad tiene su ficha con superficies, tipología y orientación.', 'Sumé el entorno urbano real con datos abiertos de la Intendencia de Montevideo.'] },
  { id: 'web', nombre: 'Sitio web de Estudio 21', bajada: 'El sitio del estudio, rehecho para publicar de forma simple.', accion: 'Navegar el sitio', url: 'https://abellasantiago.github.io/Estudio-21/', tecnica: 'Astro, TypeScript y GitHub Actions',
    items: ['Pasé el sitio de WordPress a páginas estáticas, más rápidas y fáciles de mantener.', 'Publiqué 10 obras, cada una con ficha, galería y mapa de situación.', 'Cada cambio pasa por 57 pruebas automáticas y se publica solo.'] }
];

export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
export const tramo = (v, a, b) => clamp((v - a) / (b - a)), suave = (v, a = 0, b = 1) => { const x = tramo(v, a, b); return x * x * (3 - 2 * x); };
export const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const ext = 'target="_blank" rel="noopener noreferrer"';
/** «Administración integral, gestión de proyectos»: minúscula después de la coma, salvo nombres propios. */
export const enLinea = l => l.map((x, i) => i && !/^(Python|C#|JavaScript|Three|Astro|Git |Microsoft)/.test(x) ? x[0].toLowerCase() + x.slice(1) : x).join(', ');

/** Cursor suavizado, en píxeles y en -1..1. */
export const cursor = { x: innerWidth * .6, y: innerHeight * .4, sx: innerWidth * .6, sy: innerHeight * .4, nx: 0, ny: 0, vx: 0, vy: 0, dentro: false };
addEventListener('pointermove', e => { cursor.x = e.clientX; cursor.y = e.clientY; cursor.dentro = true; }, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { cursor.dentro = false; });
gsap.ticker.add((_, ms) => {
  const k = 1 - Math.exp(-Math.min(ms, 50) * .008), ox = cursor.sx, oy = cursor.sy;
  cursor.sx += (cursor.x - ox) * k; cursor.sy += (cursor.y - oy) * k; cursor.vx = cursor.sx - ox; cursor.vy = cursor.sy - oy;
  cursor.nx = quieto ? 0 : cursor.sx / innerWidth * 2 - 1; cursor.ny = quieto ? 0 : cursor.sy / innerHeight * 2 - 1;
});

/** Scroll suave sincronizado con las animaciones, y anclas que viajan hasta su sección. */
export let lenis = null;
export function iniciar({ suavidad = .11, margen = 0 } = {}) {
  if (!quieto) {
    lenis = new Lenis({ lerp: suavidad, wheelMultiplier: .95 }); lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  }
  const ir = d => {
    const y = d.getBoundingClientRect().top + scrollY - margen + innerHeight * +(d.dataset.ancla || 0);
    lenis ? lenis.scrollTo(y, { duration: 1.5, easing: t => t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2 }) : scrollTo(0, y);
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return; const d = $(a.getAttribute('href')); if (!d) return;
    e.preventDefault(); ir(d); history.replaceState(null, '', a.getAttribute('href')); d.tabIndex = -1; d.focus({ preventScroll: true });
  });
  const enlaces = $$('nav a[href^="#"]');
  const secciones = $$('main section[id]'); let actual = null;
  gsap.ticker.add(() => {
    const s = secciones.findLast(e => e.getBoundingClientRect().top <= innerHeight / 2)?.id; if (s === actual) return; actual = s;
    enlaces.forEach(a => a.hash === '#' + s ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  });
  addEventListener('load', () => ScrollTrigger.refresh()); document.fonts.ready.then(() => ScrollTrigger.refresh());
  calentar();
}

/** Prepara las imágenes grandes con la página quieta, así no traban la primera vez que se ven. */
async function calentar() {
  await new Promise(r => setTimeout(r, 1200));
  for (const i of $$('main img')) {
    i.decoding = 'sync';
    try { await i.decode(); } catch { /* si una falla, la página sigue igual */ }
    await new Promise(r => setTimeout(r, 40));
  }
}

/** Botones que se dejan atraer por el cursor. */
export function imanes(sel = '[data-iman]', f = .28) {
  if (quieto) return;
  $$(sel).forEach(b => {
    const x = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3' });
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * f); y((e.clientY - r.top - r.height / 2) * f); });
    b.addEventListener('pointerleave', () => { x(0); y(0); });
  });
}
