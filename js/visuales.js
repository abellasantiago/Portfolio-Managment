/* Los dibujos de las secciones de texto: células, abanico, planilla y lectura. */
const $ = s => document.querySelector(s);
const azar = semilla => () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };

/** Un campo de microscopio: células irregulares con su núcleo. */
export function celulas(c = $('[data-celulas]')) {
  const x = c.getContext('2d'); if (!x) return;
  const T = c.width, r = azar(77), n = 13, paso = T / n, pts = [];
  x.fillStyle = '#8fc4ae'; x.fillRect(0, 0, T, T);
  for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) pts.push([(i + .5 + (j % 2 ? .5 : 0) + (r() - .5) * .62) * paso, (j + .5 + (r() - .5) * .62) * paso]);
  for (const [px, py] of pts) {
    // celda de Voronoi: se recorta un cuadrado con la mediatriz de cada vecino
    let pol = [[-paso, -paso], [paso, -paso], [paso, paso], [-paso, paso]].map(([a, b]) => [px + a * 1.3, py + b * 1.3]);
    for (const [qx, qy] of pts) {
      const dx = qx - px, dy = qy - py, d = Math.hypot(dx, dy); if (!d || d > paso * 2.7) continue;
      const lado = p => (p[0] - px) * dx + (p[1] - py) * dy - d * d / 2 + d * 3.2, out = [];
      pol.forEach((a, k) => { const b = pol[(k + 1) % pol.length], la = lado(a), lb = lado(b); if (la <= 0) out.push(a); if (la * lb < 0) { const t = la / (la - lb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } });
      pol = out; if (pol.length < 3) break;
    }
    if (pol.length < 3) continue;
    const med = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], t = r();
    x.beginPath(); x.moveTo(...med(pol.at(-1), pol[0])); pol.forEach((a, k) => x.quadraticCurveTo(...a, ...med(a, pol[(k + 1) % pol.length]))); x.closePath();
    x.fillStyle = `hsl(${156 + t * 10} ${38 + t * 14}% ${83 + t * 9}%)`; x.fill();
    const cx = pol.reduce((s, a) => s + a[0], 0) / pol.length, cy = pol.reduce((s, a) => s + a[1], 0) / pol.length, rn = paso * (.13 + r() * .1), g = r() * 3;
    x.beginPath(); x.ellipse(cx, cy, rn * 1.25, rn, g, 0, 7); x.fillStyle = r() < .1 ? '#b4553a' : `hsl(164 ${48 + t * 12}% ${24 + t * 12}%)`; x.fill();
    x.beginPath(); x.arc(cx + rn * .3, cy - rn * .2, rn * .22, 0, 7); x.fillStyle = '#ffffff66'; x.fill();
  }
}

/** Líneas que se abren desde un punto: diversificar y acotar el riesgo. */
export function abanico(s = $('[data-abanico]')) {
  const r = azar(41); let h = '';
  for (let k = 0; k < 9; k++) {
    let y = 300, d = 'M0 300', v = 0; const rumbo = (k - 4.6) * -2.5;
    for (let i = 1; i <= 30; i++) { v = v * .55 + (r() - .5) * 26; y += v + rumbo * (.35 + i / 34); d += ` L${i * 20} ${y.toFixed(1)}`; }
    h += `<path d="${d}" pathLength="1" class="${k === 7 ? 'fuerte' : ''}" style="--i:${k}"/>`;
  }
  s.innerHTML = h;
}

/** El párrafo se va leyendo con el scroll. El texto queda intacto para lectores de pantalla. */
export function lectura(p = $('[data-lectura]')) {
  const w = p.textContent.trim().split(/\s+/); p.style.setProperty('--n', w.length);
  p.innerHTML = w.map((t, i) => `<span style="--i:${i}">${t}</span>`).join(' ');
}

/** La planilla: la celda activa recorre los gastos; con el mouse se elige la fila. */
export function planilla(q = $('[data-planilla]')) {
  const filas = [...q.querySelectorAll('tr')].slice(1), f = q.querySelector('.formula span'); let i = 2;
  const ver = k => { i = k; filas.forEach((t, j) => t.classList.toggle('activa', j === k)); f.textContent = `=SUMAR.SI(rubro; "${filas[k].cells[1].textContent}"; gasto)`; };
  q.addEventListener('pointerover', e => { const k = filas.indexOf(e.target.closest('tr')); if (k >= 0) ver(k); }); ver(i);
}
