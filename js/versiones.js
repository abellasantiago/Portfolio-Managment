/* Botón para pasar de un portfolio a otro. Se ve en la computadora propia (npm run dev)
   y en el sitio publicado solo si el enlace termina en ?versiones. Las visitas no lo ven. */
const VERSIONES = [['', 'La sala'], ['oscuro/', 'Oscuro'], ['punto/', 'Punto'], ['taller/', 'Taller']];
const local = ['localhost', '127.0.0.1'].includes(location.hostname), opciones = new URLSearchParams(location.search);
if ((local || opciones.has('versiones')) && !opciones.has('captura')) {
  const raiz = new URL('../', import.meta.url), aca = location.pathname.replace(/index\.html$/, '');
  const lista = VERSIONES.map(([carpeta, nombre]) => { const u = new URL(carpeta, raiz); return { nombre, url: u.pathname + (local ? '' : '?versiones'), actual: u.pathname === aca }; });
  const caja = document.createElement('div'), s = caja.attachShadow({ mode: 'open' });   // aparte, para que no se mezclen los estilos de cada sitio
  caja.style.cssText = 'position:fixed;right:1rem;bottom:1rem;z-index:60';
  s.innerHTML = `<style>
    * { box-sizing: border-box; } :host { font: 500 15px/1.2 system-ui, sans-serif; }
    button, nav { background: #16181d; color: #fff; border: 1px solid #ffffff40; border-radius: 10px; box-shadow: 0 6px 24px #0005; }
    button { display: block; margin-left: auto; min-height: 44px; padding: 0 1rem; font: inherit; cursor: pointer; }
    nav { margin-bottom: .5rem; padding: .3rem; min-width: 10rem; } nav[hidden] { display: none; }
    a { display: flex; align-items: center; min-height: 44px; padding: 0 .8rem; border-radius: 7px; color: inherit; text-decoration: none; }
    a:hover { background: #ffffff1f; } a[aria-current] { background: #fff; color: #16181d; }
    :focus-visible { outline: 2px solid #7db4ff; outline-offset: 2px; }
  </style><nav id="lista" aria-label="Versiones del portfolio" hidden>${lista.map(v => `<a href="${v.url}"${v.actual ? ' aria-current="page"' : ''}>${v.nombre}</a>`).join('')}</nav>
  <button type="button" aria-expanded="false" aria-controls="lista">Versión: ${lista.find(v => v.actual)?.nombre ?? 'elegir'}</button>`;
  const boton = s.querySelector('button'), nav = s.querySelector('nav');
  const abrir = v => { nav.hidden = !v; boton.setAttribute('aria-expanded', String(v)); };
  boton.addEventListener('click', () => abrir(nav.hidden));
  caja.addEventListener('keydown', e => { if (e.key === 'Escape') { abrir(false); boton.focus(); } });
  for (const t of ['click', 'pointerdown', 'keydown']) caja.addEventListener(t, e => e.stopPropagation());   // que el sitio de atrás no lo tome como suyo
  document.addEventListener('pointerdown', () => abrir(false));
  document.body.append(caja);
}
