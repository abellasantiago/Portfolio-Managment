/* Aptitudes: las fichas caen desordenadas y se acomodan solas; el botón las vuelve a mezclar.
   El orden es el de la página (HTML y CSS): el desorden es solo un desplazamiento sobre ese lugar. */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const MATTER = 'https://cdn.jsdelivr.net/npm/matter-js@0.20.0/+esm';

export function aptitudes(lista, boton, quieto) {
  const fichas = [...lista.querySelectorAll('.ficha-apt')].map(el => ({ el, x: 0, y: 0, a: 0 })); let M = null, motor = null, muros = [], modo = 'orden', W = 1, H = 1, t = 0, mano = null, visible = false, usado = false;
  const poner = f => { f.el.style.transform = Math.abs(f.x) + Math.abs(f.y) + Math.abs(f.a) < .02 ? '' : `translate(${f.x.toFixed(2)}px, ${f.y.toFixed(2)}px) rotate(${f.a.toFixed(4)}rad)`; };
  const medir = () => {
    const c = lista.getBoundingClientRect(); W = c.width; H = Math.max(300, Math.min(c.height, innerHeight * .66));   // en el celular el piso queda a la vista
    fichas.forEach(f => { const v = f.el.style.transform; f.el.style.transform = 'none'; const r = f.el.getBoundingClientRect(); f.el.style.transform = v; Object.assign(f, { w: r.width, h: r.height, cx: r.left - c.left + r.width / 2, cy: r.top - c.top + r.height / 2 }); });
    if (motor) { M.Composite.remove(motor.world, muros); muros = [[W / 2, H + 60, W + 400, 120], [-60, H / 2 - 900, 120, H + 2400], [W + 60, H / 2 - 900, 120, H + 2400]].map(q => M.Bodies.rectangle(...q, { isStatic: true, friction: .6 })); M.Composite.add(motor.world, muros); }
  };
  const rotular = () => { boton.textContent = modo === 'orden' ? 'Desordenar' : 'Ordenar'; };

  function desordenar(caen) {
    modo = 'caos'; t = 0; rotular(); medir(); M.Composite.remove(motor.world, fichas.map(f => f.c).filter(Boolean));
    fichas.forEach((f, i) => {
      const x = caen ? clamp((i * .381966 % 1) * W, f.w / 2 + 4, W - f.w / 2 - 4) : f.cx + f.x, y = caen ? -60 - i * 74 : f.cy + f.y;
      f.c = M.Bodies.rectangle(x, y, f.w, f.h, { chamfer: { radius: f.h / 2 - 1 }, restitution: .28, friction: .35, frictionAir: .012, density: .001, angle: caen ? (i % 5 - 2) * .16 : f.a });
      if (!caen) { M.Body.setVelocity(f.c, { x: ((i * 7) % 11 - 5) * 1.5, y: -7 - (i * 5) % 8 }); M.Body.setAngularVelocity(f.c, ((i * 3) % 7 - 3) * .022); }
    });
    M.Composite.add(motor.world, fichas.map(f => f.c));
  }
  function ordenar() { modo = 'orden'; t = 0; rotular(); soltar(); fichas.forEach(f => { f.vx = f.vy = f.va = 0; f.a = Math.atan2(Math.sin(f.a), Math.cos(f.a)); }); }
  const soltar = () => { if (mano) { M.Composite.remove(motor.world, mano.hilo); mano = null; lista.classList.remove('agarrando'); } };

  async function iniciar() {
    try { const m = await import(MATTER); M = m.default?.Engine ? m.default : m; } catch (e) { console.warn('Las aptitudes quedan ordenadas:', e); return false; }
    motor = M.Engine.create({ gravity: { x: 0, y: 1.25 } }); boton.hidden = false; return true;
  }
  let listo = null; const preparar = () => listo ||= iniciar();
  boton.addEventListener('click', async () => { usado = true; if (!await preparar()) return; if (quieto()) return; modo === 'orden' ? desordenar(false) : ordenar(); });
  if (!quieto()) {
    new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); preparar(); } }, { rootMargin: '80% 0px' }).observe(lista);
    // la primera vez que se ve, caen; si nadie las toca, a los segundos se ordenan
    new IntersectionObserver(async (es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); if (await preparar() && !usado) desordenar(true); } }, { rootMargin: '0px 0px -40% 0px' }).observe(lista);
  }
  new IntersectionObserver(es => { visible = es.at(-1).isIntersecting; }).observe(lista);

  /* Con el mouse se arrastran; con el dedo, un toque las hace saltar. */
  const lugar = e => { const c = lista.getBoundingClientRect(); return { x: e.clientX - c.left, y: e.clientY - c.top }; };
  const cual = e => fichas.find(q => q.el === e.target.closest('.ficha-apt'));
  lista.addEventListener('click', e => { const f = cual(e); if (!f || !motor || modo !== 'caos' || e.pointerType === 'mouse' || quieto()) return; usado = true; M.Body.setVelocity(f.c, { x: (Math.random() - .5) * 8, y: -13 }); M.Body.setAngularVelocity(f.c, (Math.random() - .5) * .25); });
  lista.addEventListener('pointerdown', e => {
    const f = cual(e); if (!f || !motor || e.button || quieto() || e.pointerType !== 'mouse') return; usado = true;
    if (modo === 'orden') { if (t < 1.6) return; desordenar(false); }
    e.preventDefault(); const p = lugar(e), dx = p.x - f.c.position.x, dy = p.y - f.c.position.y; mano = { f, hilo: M.Constraint.create({ pointA: p, bodyB: f.c, pointB: { x: dx, y: dy }, length: 0, stiffness: .12, damping: .12 }) }; M.Composite.add(motor.world, mano.hilo); lista.classList.add('agarrando');
  });
  addEventListener('pointermove', e => { if (mano) mano.hilo.pointA = lugar(e); }, { passive: true }); addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);

  let resto = 0;
  return {
    medir() { medir(); if (modo === 'caos') fichas.forEach(f => { if (f.c && (f.c.position.x > W || f.c.position.y > H + 40)) M.Body.setPosition(f.c, { x: clamp(f.c.position.x, 60, W - 60), y: 40 }); }); },
    cuadro(dt) {
      if (!motor || !visible) return; t += dt;
      if (modo === 'caos') {
        resto = Math.min(resto + dt * 1000, 50); while (resto >= 16.6) { M.Engine.update(motor, 16.6); resto -= 16.6; }
        fichas.forEach(f => { f.x = f.c.position.x - f.cx; f.y = f.c.position.y - f.cy; f.a = f.c.angle; poner(f); });
        if (!usado && t > 4.4) ordenar();
      } else if (t < 4) fichas.forEach((f, i) => { if (t < i * .035) return; const k = 90, c = 15; for (const q of ['x', 'y', 'a']) { const v = 'v' + q; f[v] = (f[v] || 0) + (-k * f[q] - c * (f[v] || 0)) * dt; f[q] += f[v] * dt; } poner(f); });
    }
  };
}
