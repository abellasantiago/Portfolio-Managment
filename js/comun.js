/* Contenido, scroll suave y utilidades de Taller. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { A, CV } from './contenido.js';
export { PERFIL, RESUMEN, TRABAJOS, ESTUDIOS, APTITUDES, MAIL } from './contenido.js';
gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };

export const IMG = {
  retrato: A + 'img/santiago-abella-recorte.webp', escritorio: A + 'img/proyectos/sitio-escritorio.webp', telefono: A + 'img/proyectos/sitio-telefono.webp'
};
export { CV };
export const LINKEDIN = 'https://www.linkedin.com/in/santiagoabella/', TEL = '+598 94 388 662';
export const PROYECTOS = [
  { id: 'showroom', nombre: 'Showroom 3D', bajada: 'Un recorrido 3D para vender un edificio antes de construirlo.', accion: 'Abrir el showroom', url: 'https://claude.ai/artifact/CGgKzezBeTm1ifcuuZnQts', tecnica: 'Three.js, WebGL y datos abiertos',
    items: ['Armé el modelo a partir de los planos del proyecto ejecutivo, con sus 35 unidades amuebladas.', 'Cada unidad tiene su ficha con superficies, tipología y orientación.', 'Sumé el entorno urbano real con datos abiertos de la Intendencia de Montevideo.'] },
  { id: 'web', nombre: 'Sitio web de Estudio 21', bajada: 'El sitio del estudio, rehecho para publicar de forma simple.', accion: 'Navegar el sitio', url: 'https://abellasantiago.github.io/Estudio-21/', tecnica: 'Astro, TypeScript y GitHub Actions',
    items: ['Pasé el sitio de WordPress a páginas estáticas, más rápidas y fáciles de mantener.', 'Publiqué 10 obras, cada una con ficha, galería y mapa de situación.', 'Cada cambio pasa por 57 pruebas automáticas y se publica solo.'] }
];

export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const ext = 'target="_blank" rel="noopener noreferrer"';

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
