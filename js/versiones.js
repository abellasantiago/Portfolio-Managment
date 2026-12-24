/* Botón para pasar de La sala a Taller y volver. Se ve en la computadora propia (npm run dev)
   y en el sitio publicado solo si el enlace termina en ?versiones. Las visitas no lo ven. */
const local = ['localhost', '127.0.0.1'].includes(location.hostname), opciones = new URLSearchParams(location.search);
if ((local || opciones.has('versiones')) && !opciones.has('captura')) {
  const raiz = new URL('../', import.meta.url), taller = new URL('taller/', raiz), enTaller = location.pathname.startsWith(taller.pathname);
  const caja = document.createElement('div'), s = caja.attachShadow({ mode: 'open' });   // aparte, para que no se mezclen los estilos de cada sitio
  caja.style.cssText = 'position:fixed;right:1rem;bottom:1rem;z-index:60';
  s.innerHTML = `<style>
    a { display: flex; align-items: center; min-height: 44px; padding: 0 1rem; box-sizing: border-box; background: #16181d; color: #fff; border: 1px solid #ffffff40; border-radius: 10px; box-shadow: 0 6px 24px #0005; font: 500 15px/1.2 system-ui, sans-serif; text-decoration: none; }
    a:hover { background: #2b2f38; } a:focus-visible { outline: 2px solid #7db4ff; outline-offset: 2px; }
  </style><a href="${(enTaller ? raiz : taller).pathname}${local ? '' : '?versiones'}">${enTaller ? 'Ver La sala' : 'Ver Taller'}</a>`;
  for (const t of ['click', 'pointerdown', 'keydown']) caja.addEventListener(t, e => e.stopPropagation());   // que el sitio de atrás no lo tome como suyo
  document.body.append(caja);
}
