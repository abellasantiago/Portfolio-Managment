/* ==========================================================================
   Project demos: small, working versions of each case.
   ========================================================================== */
(() => {
  'use strict';
  const D = window.SA_DATA || {};
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const paused = () => reduceMQ.matches || root.classList.contains('motion-paused');
  const n1 = new Intl.NumberFormat('es-UY', { maximumFractionDigits: 1 });
  const n0 = new Intl.NumberFormat('es-UY', { maximumFractionDigits: 0 });
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content; };
  const onVisible = (el, fn, margin = '0px') => {
    if (!('IntersectionObserver' in window)) { fn(true); return; }
    new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting)), { rootMargin: margin }).observe(el);
  };
  const cssVar = name => getComputedStyle(root).getPropertyValue(name).trim();

  const tipo = d => d === 0 ? 'Monoambiente' : d === 1 ? '1 dormitorio' : '2 dormitorios';

  /* ------------------------------------------------------------------------
     1 · Chaná I — façade of the 35 units
     ------------------------------------------------------------------------ */
  function facade(el) {
    const units = D.chana || [];
    if (!units.length) return;
    const order = ['N3', 'N2', 'N1', 'PB'];
    const counts = [0, 1, 2].map(d => units.filter(u => u[2] === d).length);
    el.textContent = '';
    el.appendChild(h(`
      <div class="facade-filters" role="group" aria-label="Filtrar unidades por tipología">
        <button type="button" data-f="all" aria-pressed="true">Todas<span>${units.length}</span></button>
        <button type="button" data-f="0" aria-pressed="false">Monoambiente<span>${counts[0]}</span></button>
        <button type="button" data-f="1" aria-pressed="false">1 dormitorio<span>${counts[1]}</span></button>
        <button type="button" data-f="2" aria-pressed="false">2 dormitorios<span>${counts[2]}</span></button>
      </div>
      <div class="facade-grid">
        ${order.map(f => {
          const fl = units.filter(u => u[1] === f).sort((a, b) => (a[5].startsWith('Interno') - b[5].startsWith('Interno')));
          return `<div class="facade-row"><span class="facade-level">${f}</span><div class="facade-units">${fl.map(u =>
            `<button type="button" class="unit${u[5].startsWith('Interno') ? ' is-inner' : ''}" style="--w:${u[3]}" data-code="${u[0]}" data-d="${u[2]}" aria-label="${u[0]}, ${tipo(u[2])}, ${n1.format(u[3])} metros cuadrados propios"><span>${u[0].slice(2)}</span></button>`).join('')}</div></div>`;
        }).join('')}
        <div class="facade-ground"><span>Chaná 2033</span><span>Frente a la calle, luego unidades internas</span></div>
      </div>
      <div class="facade-card" aria-live="polite"></div>
    `));
    const card = $('.facade-card', el);
    const btns = $$('.unit', el);
    let filter = 'all', locked = null;

    const summary = () => {
      const list = filter === 'all' ? units : units.filter(u => u[2] === +filter);
      const min = Math.min(...list.map(u => u[3])), max = Math.max(...list.map(u => u[3]));
      card.innerHTML = `<p class="facade-sum"><strong>${list.length} unidades</strong> de ${n1.format(min)} a ${n1.format(max)} m² propios.</p><p class="facade-hint">Elegí una unidad para ver su ficha.</p>`;
    };
    const show = code => {
      const u = units.find(x => x[0] === code);
      if (!u) { summary(); return; }
      const share = Math.round(u[3] / u[4] * 100);
      card.innerHTML = `
        <div class="facade-unit-head"><strong>${u[0]}</strong><span>${tipo(u[2])}</span></div>
        <dl class="facade-facts">
          <div><dt>Nivel</dt><dd>${esc((D.floors || {})[u[1]] || u[1])}</dd></div>
          <div><dt>Ubicación</dt><dd>${esc(u[5])}</dd></div>
          <div><dt>Propios</dt><dd>${n1.format(u[3])} m²</dd></div>
          <div><dt>Total</dt><dd>${n1.format(u[4])} m²</dd></div>
        </dl>
        <div class="facade-bar" aria-hidden="true"><i style="width:${share}%"></i></div>
        <p class="facade-hint">${share} % de la superficie total es propia; el resto es patio, balcón y espacios comunes.</p>`;
    };
    const mark = () => btns.forEach(b => {
      b.classList.toggle('is-dim', filter !== 'all' && b.dataset.d !== filter);
      b.classList.toggle('is-active', b.dataset.code === locked);
      b.setAttribute('aria-pressed', String(b.dataset.code === locked));
    });

    $$('.facade-filters button', el).forEach(b => b.addEventListener('click', () => {
      filter = b.dataset.f;
      $$('.facade-filters button', el).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      if (locked && filter !== 'all' && units.find(u => u[0] === locked)[2] !== +filter) locked = null;
      mark(); locked ? show(locked) : summary();
    }));
    btns.forEach(b => {
      b.addEventListener('pointerenter', () => show(b.dataset.code));
      b.addEventListener('focus', () => show(b.dataset.code));
      b.addEventListener('pointerleave', () => locked ? show(locked) : summary());
      b.addEventListener('blur', () => locked ? show(locked) : summary());
      b.addEventListener('click', () => { locked = locked === b.dataset.code ? null : b.dataset.code; mark(); locked ? show(locked) : summary(); });
    });

    // A few windows are lit, and change slowly while the demo is on screen.
    btns.forEach(b => b.classList.toggle('is-lit', Math.random() < .5));
    let timer = 0;
    onVisible(el, vis => {
      clearInterval(timer);
      if (vis) timer = setInterval(() => { if (!paused()) btns[(Math.random() * btns.length) | 0].classList.toggle('is-lit'); }, 900);
    });
    mark(); summary();
  }

  /* ------------------------------------------------------------------------
     2 · Estudio 21 — from a data file to a published page
     ------------------------------------------------------------------------ */
  function cms(el) {
    const list = D.estudio21 || [];
    if (!list.length) return;
    const estado = { terminado: 'Terminado', 'en-proceso': 'En obra', proximamente: 'Próximamente' };
    el.textContent = '';
    el.appendChild(h(`
      <div class="cms-list" role="group" aria-label="Elegir un proyecto">
        ${list.map((p, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}"><i class="st st-${p.estado}" aria-hidden="true"></i>${esc(p.nombre)}</button>`).join('')}
      </div>
      <div class="cms-split">
        <div class="cms-code" aria-label="Archivo de datos del proyecto">
          <p class="cms-file"></p>
          <pre><code></code></pre>
        </div>
        <div class="cms-arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14m-5-5 5 5-5 5"/></svg></div>
        <article class="cms-card" aria-live="polite"></article>
      </div>
    `));
    const code = $('code', el), file = $('.cms-file', el), card = $('.cms-card', el);
    const btns = $$('.cms-list button', el);
    let idx = 0, auto = true, timer = 0;

    const windows = p => {
      const n = p.unidades || 4;
      const cols = Math.min(6, Math.max(3, Math.ceil(Math.sqrt(n * 1.6))));
      const rows = Math.ceil(n / cols);
      let out = '';
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const k = r * cols + c; if (k >= n) break;
        const lit = ((k * 7 + p.nombre.length) % 5) < 2;
        out += `<rect x="${14 + c * (72 / cols)}" y="${70 - (r + 1) * (52 / Math.max(rows, 3))}" width="${72 / cols - 3}" height="${52 / Math.max(rows, 3) - 3}" rx="1" class="${lit ? 'lit' : ''}"/>`;
      }
      return `<svg class="cms-art" viewBox="0 0 100 80" aria-hidden="true"><path class="ground" d="M0 72h100"/>${out}</svg>`;
    };

    const render = i => {
      idx = i;
      const p = list[i];
      btns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
      file.textContent = `proyectos/${p.slug}.md`;
      const rows = [
        ['nombre', p.nombre], ['estado', p.estado], ['barrio', p.barrio], ['direccion', p.direccion], ['anio', p.anio],
        p.unidades ? ['unidades', p.unidades] : ['tipoObra', p.tipoObra],
        ['metros', p.metros || null]
      ];
      if (p.showroom) rows.push(['showroom', true]);
      code.innerHTML = '<span class="cm">---</span>\n' + rows.map(([k, v], n) => {
        const val = v === null ? '<span class="cm"># sin dato oficial</span>' : typeof v === 'number' || typeof v === 'boolean' ? `<span class="num">${v}</span>` : `<span class="str">${esc(v)}</span>`;
        return `<span class="ln" style="--d:${n}"><span class="key">${k}</span>: ${val}</span>`;
      }).join('\n') + '\n<span class="cm">---</span>';
      card.innerHTML = `
        <div class="cms-card-img">${windows(p)}<span class="cms-state st-${p.estado}">${estado[p.estado]}</span></div>
        <div class="cms-card-body">
          <h4>${esc(p.nombre)}</h4>
          <p>${esc(p.barrio)}, ${esc(p.direccion)}</p>
          <dl>
            <div><dt>${p.unidades ? 'Unidades' : 'Tipo'}</dt><dd>${p.unidades || esc(p.tipoObra)}</dd></div>
            <div><dt>Superficie</dt><dd>${p.metros ? n0.format(p.metros) + ' m²' : 'Pendiente'}</dd></div>
            <div><dt>${p.estado === 'terminado' ? 'Año' : 'Entrega'}</dt><dd>${p.anio}</dd></div>
          </dl>
          ${p.showroom ? '<span class="cms-extra">Incluye showroom 3D</span>' : ''}
        </div>`;
      card.classList.remove('is-in'); void card.offsetWidth; card.classList.add('is-in');
      code.classList.remove('is-in'); void code.offsetWidth; code.classList.add('is-in');
    };
    btns.forEach(b => b.addEventListener('click', () => { auto = false; clearInterval(timer); render(+b.dataset.i); }));
    el.addEventListener('pointerenter', () => { auto = false; clearInterval(timer); }, { once: true });
    onVisible(el, vis => {
      clearInterval(timer);
      if (vis && auto) timer = setInterval(() => { if (!paused()) render((idx + 1) % list.length); }, 3400);
    });
    render(0);
  }

  /* ------------------------------------------------------------------------
     3 · Budget control — scrub a 12-month build
     ------------------------------------------------------------------------ */
  function budget(el) {
    // Sample data. [name, budget US$, start month, end month, final deviation]
    const R = [
      ['Estructura', 420000, 1, 6, -.02],
      ['Albañilería', 260000, 3, 9, .03],
      ['Sanitaria', 140000, 4, 10, .04],
      ['Eléctrica', 120000, 5, 11, .01],
      ['Aberturas', 180000, 7, 11, .12],
      ['Terminaciones', 210000, 8, 12, .07]
    ];
    const total = R.reduce((s, r) => s + r[1], 0);
    const usd = v => 'US$ ' + n0.format(Math.round(v / 1000)) + ' mil';
    const k = v => n0.format(Math.round(v / 1000)) + ' mil';
    el.textContent = '';
    el.appendChild(h(`
      <div class="budget-kpis">
        <div><span>Presupuesto, US$</span><strong>${k(total)}</strong></div>
        <div><span>Previsto, US$</span><strong class="k-plan">—</strong></div>
        <div><span>Ejecutado, US$</span><strong class="k-real">—</strong></div>
        <div><span>Desvío</span><strong class="k-dev">—</strong></div>
      </div>
      <div class="budget-table" role="table" aria-label="Ejecución por rubro">
        <div class="budget-row budget-head" role="row"><span role="columnheader">Rubro</span><span role="columnheader">Ejecutado frente a lo previsto</span><span role="columnheader">Desvío</span></div>
        ${R.map(r => `<div class="budget-row" role="row"><span role="cell">${r[0]}<small>${usd(r[1])}</small></span><span role="cell" class="budget-bar"><i class="plan"></i><i class="real"></i></span><span role="cell" class="budget-dev">—</span></div>`).join('')}
      </div>
      <div class="budget-control">
        <label for="budget-month">Mes de obra</label>
        <input id="budget-month" type="range" min="1" max="12" step="1" value="1" data-cursor="Arrastrar">
        <output for="budget-month" class="budget-month">Mes 1 de 12</output>
      </div>
      <p class="budget-alert" aria-live="polite"></p>
    `));
    const rows = $$('.budget-row:not(.budget-head)', el);
    const input = $('input', el), out = $('.budget-month', el), alert = $('.budget-alert', el);
    const kPlan = $('.k-plan', el), kReal = $('.k-real', el), kDev = $('.k-dev', el);
    const pct = v => (v > 0 ? '+' : v < 0 ? '−' : '') + n1.format(Math.abs(v * 100)) + ' %';

    const at = m => R.map(([, b, s, e, dev]) => {
      const p = clamp((m - s + 1) / (e - s + 1), 0, 1);
      const planned = b * p;
      const real = planned * (1 + dev * Math.min(1, p * 1.4));
      return { planned, real, b, p };
    });
    const render = m => {
      const v = at(m);
      let sp = 0, sr = 0;
      const flagged = [];
      v.forEach((r, i) => {
        sp += r.planned; sr += r.real;
        const dev = r.planned ? (r.real - r.planned) / r.planned : 0;
        const row = rows[i];
        $('.plan', row).style.width = (r.planned / r.b * 100).toFixed(1) + '%';
        $('.real', row).style.width = Math.min(r.real / r.b * 100, 115).toFixed(1) + '%';
        const d = $('.budget-dev', row);
        d.textContent = r.planned ? pct(dev) : '—';
        const hot = r.planned && dev > .05;
        row.classList.toggle('is-over', !!hot);
        row.classList.toggle('is-under', !!r.planned && dev < -.01);
        if (hot) flagged.push(`${R[i][0]} ${pct(dev)}`);
      });
      const dev = sp ? (sr - sp) / sp : 0;
      kPlan.textContent = k(sp); kReal.textContent = k(sr); kDev.textContent = pct(dev);
      kDev.classList.toggle('is-over', dev > .03);
      out.textContent = `Mes ${m} de 12`;
      input.setAttribute('aria-valuetext', `Mes ${m} de 12`);
      alert.innerHTML = flagged.length
        ? `<strong>Revisar:</strong> ${flagged.join(', ')} sobre lo previsto.`
        : 'Sin desvíos por encima del 5 %.';
      alert.classList.toggle('is-over', flagged.length > 0);
    };
    input.addEventListener('input', () => { played = true; render(+input.value); });
    render(1);

    // First time on screen: play the build up to month 9, then hand control over.
    let played = false;
    onVisible(el, vis => {
      if (!vis || played) return;
      played = true;
      if (paused()) { input.value = 9; render(9); return; }
      let m = 1;
      const step = () => { if (+input.value !== m - 1 && m > 1) return; input.value = m; render(m); if (m++ < 9) setTimeout(step, 260); };
      setTimeout(step, 400);
    }, '-20% 0px');
  }

  /* ------------------------------------------------------------------------
     4 · Lab billing — orders flowing from order to collection
     ------------------------------------------------------------------------ */
  function flow(el) {
    el.textContent = '';
    el.appendChild(h(`
      <div class="flow-top">
        <button type="button" class="flow-switch" aria-pressed="true"><span class="flow-knob" aria-hidden="true"></span>Controlar antes de facturar</button>
        <p class="flow-explain">Con control, los errores se corrigen antes de facturar y la mutualista no rechaza.</p>
      </div>
      <div class="flow-stage">
        <canvas class="flow-canvas" aria-hidden="true"></canvas>
        <ol class="flow-gates"><li>Orden</li><li>Control</li><li>Factura</li><li>Cobro</li></ol>
      </div>
      <div class="flow-stats" aria-live="polite">
        <div><span>Facturas emitidas</span><strong class="s-inv">0</strong></div>
        <div><span>Rechazadas</span><strong class="s-rej">0</strong></div>
        <div><span>Días hasta el cobro</span><strong class="s-days">—</strong></div>
      </div>
    `));
    const canvas = $('canvas', el), c2 = canvas.getContext('2d');
    const sw = $('.flow-switch', el), explain = $('.flow-explain', el);
    const sInv = $('.s-inv', el), sRej = $('.s-rej', el), sDays = $('.s-days', el);
    let control = true, W = 0, H = 0, raf = 0, last = 0, spawn = 0, visible = false;
    let inv = 0, rej = 0, paidDays = [];
    const orders = [];
    const GATES = [.04, .34, .62, .9];
    let col = {};
    const readCol = () => { col = { line: cssVar('--line-2'), ok: cssVar('--sage'), lamp: cssVar('--lamp'), alert: cssVar('--alert'), ink: cssVar('--muted') }; };
    readCol();

    const reset = () => { orders.length = 0; inv = 0; rej = 0; paidDays = []; };
    const setControl = on => {
      control = on;
      sw.setAttribute('aria-pressed', String(on));
      explain.textContent = on
        ? 'Con control, los errores se corrigen antes de facturar y la mutualista no rechaza.'
        : 'Sin control, los errores llegan a la mutualista: rechaza la factura y hay que volver a emitirla.';
      reset(); prewarm();
    };
    sw.addEventListener('click', () => setControl(!control));

    function step(dt) {
      spawn -= dt;
      if (spawn <= 0) {
        spawn = .32 + Math.random() * .3;
        orders.push({ x: 0, lane: Math.random(), err: Math.random() < .22, hold: 0, state: 'ok', age: 0, back: false });
      }
      for (let i = orders.length - 1; i >= 0; i--) {
        const o = orders[i];
        o.age += dt;
        if (o.hold > 0) { o.hold -= dt; if (o.hold <= 0) { o.state = 'fixed'; o.err = false; } continue; }
        const speed = o.back ? -.34 : .16;
        const prev = o.x;
        o.x += speed * dt;
        if (control && o.err && prev < GATES[1] && o.x >= GATES[1]) { o.x = GATES[1]; o.hold = .9; o.state = 'caught'; }
        if (!o.back && prev < GATES[2] && o.x >= GATES[2]) inv++;
        if (!control && o.err && !o.back && prev < .82 && o.x >= .82) { o.back = true; o.state = 'rejected'; rej++; }
        if (o.back && o.x <= GATES[2] - .04) { o.back = false; o.err = false; o.state = 'fixed'; o.age += 1.6; }
        if (o.x >= 1) { paidDays.push(30 + o.age * 2.2); if (paidDays.length > 40) paidDays.shift(); orders.splice(i, 1); }
      }
    }
    function prewarm() { for (let k = 0; k < 140; k++) step(.05); inv = 0; rej = 0; draw(); stats(); }
    function stats() {
      sInv.textContent = inv; sRej.textContent = rej;
      sDays.textContent = paidDays.length ? n0.format(paidDays.reduce((a, b) => a + b, 0) / paidDays.length) : '—';
      sRej.classList.toggle('is-over', rej > 0);
    }
    function draw() {
      if (!W) return;
      c2.clearRect(0, 0, W, H);
      const top = 14, bot = H - 14, padX = 10;
      const X = p => padX + p * (W - padX * 2);
      c2.strokeStyle = col.line; c2.lineWidth = 1;
      c2.setLineDash([3, 5]);
      GATES.forEach(g => { c2.beginPath(); c2.moveTo(X(g), top - 6); c2.lineTo(X(g), bot + 6); c2.stroke(); });
      c2.setLineDash([]);
      orders.forEach(o => {
        const y = top + o.lane * (bot - top);
        const color = o.state === 'caught' ? col.lamp : o.state === 'rejected' ? col.alert : col.ok;
        c2.globalAlpha = o.state === 'fixed' ? .7 : 1;
        c2.fillStyle = color;
        c2.beginPath(); c2.arc(X(o.x), y, o.state === 'ok' || o.state === 'fixed' ? 3.2 : 4.4, 0, Math.PI * 2); c2.fill();
        if (o.state === 'caught' || o.state === 'rejected') {
          c2.globalAlpha = .25; c2.beginPath(); c2.arc(X(o.x), y, 9, 0, Math.PI * 2); c2.fill();
        }
      });
      c2.globalAlpha = 1;
    }
    function tick(now) {
      raf = 0;
      const dt = clamp((now - last) / 1000, 0, .05); last = now;
      step(dt); draw(); stats();
      if (visible && !paused() && !document.hidden) raf = requestAnimationFrame(tick);
    }
    const run = () => { if (!raf && visible && !paused()) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const resize = () => {
      const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      W = r.width; H = r.height; canvas.width = Math.round(W * d); canvas.height = Math.round(H * d);
      c2.setTransform(d, 0, 0, d, 0, 0); draw();
    };
    new ResizeObserver(resize).observe(canvas);
    onVisible(el, vis => { visible = vis; run(); });
    document.addEventListener('visibilitychange', run);
    new MutationObserver(() => { readCol(); draw(); run(); }).observe(root, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    prewarm();
  }

  const demos = { facade, cms, budget, flow };
  $$('[data-demo]').forEach(el => { try { demos[el.dataset.demo] && demos[el.dataset.demo](el); } catch (e) { console.error(e); } });
})();
