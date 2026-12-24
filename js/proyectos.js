/* Proyectos: cada demo vive en su tarjeta. Al abrirla pasa, tal cual está, a una ficha grande; al cerrarla vuelve. */
import { panelShowroom } from './showroom.js';

const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function proyectos({ quieto, chico, debug, alAbrir, alCerrar }) {
  const tarjetas = $$('[data-proyecto]').map(el => ({ el, marco: $('.marco', el), demo: $('[data-demo]', el), boton: $('[data-abrir]', el), ficha: document.getElementById($('[data-abrir]', el).dataset.abrir) }));
  const [chana, sitio] = tarjetas, canvas = $('[data-edificio]'), lugar = $('[data-lugar]', chana.ficha), control = $('[data-showroom]'), aviso = $('[data-cargando]'), recorrido = $('.recorrido');
  let edificio = null, abierta = null, arma = 0, visible = false, forzar = true, arrastre = null;
  const panel = panelShowroom(control, $('[data-pista]'), () => edificio);

  const alta = () => lugar.clientWidth / lugar.clientHeight < .85;   // en vertical, el edificio va arriba del panel

  /* --- Abrir y cerrar: la tarjeta crece hasta ser la ficha ------------------------------------- */
  const transicion = async (nodoAntes, nodoDespues, cambio) => {
    if (quieto() || !document.startViewTransition) { cambio(); return; }
    nodoAntes.style.viewTransitionName = 'proyecto';
    const t = document.startViewTransition(() => { nodoAntes.style.viewTransitionName = ''; cambio(); nodoDespues.style.viewTransitionName = 'proyecto'; });
    for (const p of [t.ready, t.updateCallbackDone]) p.catch(() => {});
    try { await t.finished; } catch { /* se interrumpió: el cambio ya está hecho */ } nodoDespues.style.viewTransitionName = '';
  };
  const acomodar = () => { if (!edificio) return; edificio.enTarjeta(abierta !== chana); edificio.medir(); if (abierta === chana && alta()) edificio.franja(56, control.offsetTop - 34); edificio.cuadro(.016, true, true); };
  function abrir(t) {
    if (abierta) return;
    transicion(t.marco, t.ficha, () => {
      abierta = t; alAbrir(); $('[data-lugar]', t.ficha).prepend(t.demo); t.ficha.showModal(); t.ficha.scrollTop = 0; $('h2', t.ficha).focus({ preventScroll: true });
      if (t === chana) { cargar(); acomodar(); panel.pintar(); }
    });
  }
  function cerrar() {
    const t = abierta; if (!t) return;
    transicion(t.ficha, t.marco, () => {
      abierta = null; if (t === chana) { panel.salir(); ponerNoche(true); document.body.classList.remove('sobre-unidad'); }
      t.marco.append(t.demo); t.ficha.close(); alCerrar(); acomodar(); t.boton.focus({ preventScroll: true });
    });
  }
  for (const t of tarjetas) {
    t.boton.addEventListener('click', () => abrir(t));
    t.ficha.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
    $('[data-cerrar]', t.ficha).addEventListener('click', cerrar);
    t.ficha.addEventListener('pointerdown', e => { if (e.target === t.ficha) { const r = t.ficha.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) cerrar(); } });
  }

  /* --- El edificio se descarga al acercarse ------------------------------------------------------ */
  let pedido = null;
  const cargar = () => pedido ||= (async () => {
    aviso.textContent = 'Cargando el edificio';
    try {
      const { crearEdificio } = await import('./edificio.js');
      const e = await crearEdificio(canvas, { chico, avance: v => { aviso.textContent = `Cargando el edificio, ${Math.round(v * 100)} %`; } });
      edificio = e; e.noche(chana.ficha.classList.contains('noche')); if (quieto()) arma = 1; acomodar(); panel.pintar(); aviso.textContent = ''; chana.demo.classList.add('lista'); if (debug) window.__e = e;
    } catch (err) { console.error('El edificio no pudo cargarse:', err); chana.demo.classList.add('sin-3d'); control.hidden = true; aviso.textContent = 'No se pudo cargar la demo. Podés verla en «Abrir el showroom completo».'; }
  })();
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); cargar(); } }, { rootMargin: '120% 0px' }).observe(chana.el);
  new IntersectionObserver(es => { visible = es.at(-1).isIntersecting; forzar = true; }, { threshold: .15 }).observe(canvas);

  /* --- Puntero: girar el edificio y elegir unidades ------------------------------------------------ */
  const mesa = sitio.demo;
  chana.el.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !abierta) edificio?.mouse(e.clientX, e.clientY); });
  chana.el.addEventListener('pointerleave', () => { if (!abierta) edificio?.centrar(); });
  [sitio.el, sitio.ficha].forEach(z => z.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || quieto()) return; const r = z.getBoundingClientRect(); mesa.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); mesa.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3)); }));
  lugar.addEventListener('pointermove', e => {
    if (!edificio || e.pointerType !== 'mouse' && !arrastre) return;
    if (e.pointerType === 'mouse') edificio.mouse(e.clientX, e.clientY);
    if (arrastre) { const dx = e.clientX - arrastre.x; arrastre.x = e.clientX; arrastre.total += Math.abs(dx); if (arrastre.total > 5) { edificio.girar(-dx * .0062); panel.girado(); } return; }
    const u = e.target.closest('.control') ? (edificio.soltar(), null) : edificio.pasar(); document.body.classList.toggle('sobre-unidad', !!u); panel.asomar(u);
  });
  lugar.addEventListener('pointerdown', e => { if (e.button || e.target.closest('.control')) return; arrastre = { x: e.clientX, total: 0 }; lugar.classList.add('arrastrando'); });
  const fin = e => {
    if (!arrastre) return; const toque = arrastre.total <= 5 && e.type === 'pointerup'; arrastre = null; lugar.classList.remove('arrastrando');
    if (toque && edificio) { edificio.mouse(e.clientX, e.clientY); const u = edificio.pasar(); if (u) panel.elegir(u.c); if (e.pointerType !== 'mouse') edificio.soltar(); }
  };
  addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
  const llave = $('[data-noche]'), ponerNoche = v => { llave.setAttribute('aria-checked', String(v)); chana.ficha.classList.toggle('noche', v); edificio?.noche(v); };
  llave.addEventListener('click', () => ponerNoche(llave.getAttribute('aria-checked') !== 'true'));

  /* --- El sitio se recorre con el scroll de su ficha -------------------------------------------------- */
  const desplazar = () => sitio.ficha.style.setProperty('--s', clamp(sitio.ficha.scrollTop / Math.max(1, recorrido.offsetHeight - sitio.ficha.clientHeight)).toFixed(4));
  sitio.ficha.addEventListener('scroll', () => { if (abierta === sitio) desplazar(); }, { passive: true });
  sitio.ficha.addEventListener('close', () => sitio.ficha.style.removeProperty('--s'));

  return {
    medir: acomodar,
    get abierta() { return !!abierta; },
    cuadro(dt) {
      if (!edificio || !visible || abierta === sitio) return;
      if (arma < 1) arma = clamp(arma + dt / 2.6); edificio.avance(arma);
      if (abierta && alta()) edificio.franja(56, control.offsetTop - 34);
      edificio.cuadro(dt, quieto(), forzar); forzar = false;
    }
  };
}
