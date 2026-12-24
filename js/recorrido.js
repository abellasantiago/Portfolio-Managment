/* Recorrido en pantallas grandes: un gesto, un viaje. La cámara sale de una parada y frena exacta en la siguiente.
   La posición `u` vale 0 en la entrada, 1 en Perfil, y así. El scroll de la página la acompaña, no la maneja. */
import { clamp, lerp, quieto, raiz } from './nucleo.js';

export function recorrido(ids) {
  const secs = ids.map(id => document.getElementById(id)), fin = ids.length - 1; let tops = [], puesto = -1;
  const medir = () => { const max = raiz.scrollHeight - innerHeight; tops = secs.map(e => Math.min(e.offsetTop, max)); };
  const yDe = u => { const i = Math.min(fin - 1, Math.floor(u)); return lerp(tops[i], tops[i + 1], u - i); };
  const uDe = y => { let i = 0; while (i < fin - 1 && y >= tops[i + 1]) i++; return clamp(i + (y - tops[i]) / Math.max(1, tops[i + 1] - tops[i]), 0, fin); };
  medir(); let u = Math.round(uDe(scrollY)), v = 0, a = 0, viaje = null, suelto = false, ultimo = 0;
  const poner = () => { const y = yDe(u); if (Math.abs(y - puesto) < .5) return; puesto = y; scrollTo({ top: y, behavior: 'instant' }); };

  /* Curva de quinto grado: parte con la velocidad que haya y llega con velocidad y aceleración cero. No se pasa ni corrige */
  const ir = destino => {
    destino = clamp(destino, 0, fin); if (viaje?.destino === destino || (!viaje && !suelto && u === destino)) return; suelto = false;
    if (quieto()) { u = destino; v = a = 0; viaje = null; poner(); return; }
    const D = destino - u, T = Math.min(4.4, 1.3 + .55 * Math.abs(D)), T2 = T * T;
    viaje = { destino, desde: u, t: 0, T, c: [u, v, a / 2, (20 * D - 12 * v * T - 3 * a * T2) / (2 * T2 * T), (-30 * D + 16 * v * T + 3 * a * T2) / (2 * T2 * T2), (12 * D - 6 * v * T - a * T2) / (2 * T2 * T2 * T)] };
  };
  const avance = () => viaje ? viaje.t / viaje.T : 1;
  const paso = d => {
    if (!viaje) return ir(d > 0 ? Math.floor(u + .001) + 1 : Math.ceil(u - .001) - 1);
    const va = Math.sign(viaje.destino - u) || d; ir(va === d ? viaje.destino + d : d > 0 ? Math.ceil(u) : Math.floor(u));
  };

  /* Rueda y trackpad: cada impulso vale una sección. La inercia que sigue mandando el trackpad no cuenta como otro */
  let cuando = 0, signo = 0, suma = 0, cola = 0, usado = false;
  const ocupada = e => document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey;
  addEventListener('wheel', e => {
    if (ocupada(e) || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault(); if (!raiz.classList.contains('listo') || !e.deltaY) return;
    const d = e.deltaY * [1, 18, innerHeight][e.deltaMode], m = Math.abs(d), s = Math.sign(d), t = e.timeStamp;
    if (t - cuando > 180 || s !== signo) { usado = false; suma = cola = 0; } cuando = t; signo = s;
    if (!usado) { suma += m; cola = Math.max(cola, m); if (suma >= 16) { usado = true; suma = 0; paso(s); } return; }
    /* Un impulso nuevo empuja con más fuerza que la inercia, que siempre va cayendo */
    const crece = m >= 12 && (m >= cola * .98 && avance() > .55 || m >= cola * 1.5 && avance() > .28); cola += (m - cola) * .3; suma = crece ? suma + m : 0; if (suma >= 60) { suma = 0; cola = Math.max(cola, m * 1.6); paso(s); }
  }, { passive: false });

  /* Pantalla táctil grande: deslizar el dedo */
  let dedo = null;
  addEventListener('touchstart', e => { dedo = e.touches.length === 1 && !ocupada(e) ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
  addEventListener('touchmove', e => { if (document.querySelector('dialog[open]') || e.touches.length > 1) return; if (e.cancelable) e.preventDefault(); if (!dedo) return; const dy = dedo.y - e.touches[0].clientY, dx = dedo.x - e.touches[0].clientX; if (Math.abs(dy) > 34 && Math.abs(dy) > Math.abs(dx)) { dedo = null; paso(Math.sign(dy)); } }, { passive: false });

  addEventListener('keydown', e => {
    const k = { PageDown: 1, ArrowDown: 1, ' ': e.shiftKey ? -1 : 1, PageUp: -1, ArrowUp: -1, Home: 'a', End: 'z' }[e.key]; if (!k || ocupada(e) || e.altKey || (e.key === ' ' && e.target.closest?.('a, button, summary'))) return;
    e.preventDefault(); if (e.repeat && avance() < .55) return; if (k === 'a') ir(0); else if (k === 'z') ir(fin); else paso(k);
  });
  addEventListener('click', e => { const l = e.target.closest?.('a[href^="#"]'), n = l ? ids.indexOf(l.hash.slice(1)) : -1; if (n < 0 || e.metaKey || e.ctrlKey) return; e.preventDefault(); history.replaceState(null, '', l.hash); ir(n); });

  /* Barra de desplazamiento o foco del teclado: la cámara sigue al scroll y, al soltarlo, va a la parada más cercana */
  addEventListener('scroll', () => { if (viaje || Math.abs(scrollY - puesto) < 2) return; suelto = true; ultimo = performance.now(); }, { passive: true });
  addEventListener('resize', () => { medir(); puesto = -1; poner(); });

  const leer = dt => {
    if (viaje) {
      viaje.t += dt; const { t, T, c, destino } = viaje;
      if (t >= T) { u = destino; v = a = 0; viaje = null; }
      else { u = clamp(c[0] + t * (c[1] + t * (c[2] + t * (c[3] + t * (c[4] + t * c[5])))), 0, fin); v = c[1] + t * (2 * c[2] + t * (3 * c[3] + t * (4 * c[4] + t * 5 * c[5]))); a = 2 * c[2] + t * (6 * c[3] + t * (12 * c[4] + t * 20 * c[5])); }
      poner();
    } else if (suelto) {
      const w = 9, x = w * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), meta = uDe(scrollY), d = u - meta, q = (v + w * d) * dt; v = (v - w * q) * e; u = clamp(meta + (d + q) * e, 0, fin); a = 0;
      if (performance.now() - ultimo > 260) { puesto = scrollY; ir(Math.round(meta)); }
    } else poner();
    const i = Math.min(fin, Math.floor(u)); return { i, f: u - i, v, vel: viaje || suelto ? 1000 : 0 };
  };
  return { leer, ir, paso, get estado() { return { u, v, destino: viaje?.destino ?? u, suelto }; } };
}
