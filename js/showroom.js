/* Panel de la demo de Chaná I: piso, unidad y ficha. */
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const n1 = new Intl.NumberFormat('es-UY', { maximumFractionDigits: 1 }), n0 = new Intl.NumberFormat('es-UY', { maximumFractionDigits: 0 });
const TIPO = ['Monoambiente', '1 dormitorio', '2 dormitorios'], PISO = { PB: 'en planta baja', N1: 'en el piso 1', N2: 'en el piso 2', N3: 'en el piso 3' };

export function panelShowroom(panel, pista, escena) {
  const botones = $$('[data-pisos] button', panel), lista = $('[data-unidades]', panel), ficha = $('[data-ficha]', panel);
  let piso = '', elegida = null, asomada = null;

  const pintar = () => {
    const e = escena(); if (!e) return;
    const u = asomada || e.unidades.find(x => x.c === elegida);
    if (!u) {
      const l = piso ? e.unidades.filter(x => x.f === piso) : e.unidades, m = l.map(x => x.m);
      ficha.innerHTML = `<p><strong>${l.length} unidades</strong> ${piso ? PISO[piso] : 'en cuatro niveles'}, de ${n0.format(Math.min(...m))} a ${n0.format(Math.max(...m))}\u00a0m² interiores.</p>`;
      return;
    }
    const ext = u.p + u.b;
    ficha.innerHTML = `<p><strong>Unidad ${u.c.slice(2)}</strong>, ${TIPO[u.d].toLowerCase()}</p>
      <dl><div><dt>Interior</dt><dd>${n1.format(u.m)} m²</dd></div><div><dt>${u.p ? 'Patio y balcón' : 'Balcón'}</dt><dd>${ext ? n1.format(ext) + ' m²' : 'No tiene'}</dd></div><div><dt>Ubicación</dt><dd>${u.pos.startsWith('Frente') ? 'Al frente' : 'Interna'}</dd></div></dl>`;
  };
  const listar = () => {
    const e = escena(); lista.hidden = !piso; if (!piso || !e) return;
    lista.innerHTML = e.unidades.filter(u => u.f === piso).map(u => `<button type="button" data-u="${u.c}" aria-pressed="${u.c === elegida}" aria-label="Unidad ${u.c.slice(2)}, ${TIPO[u.d].toLowerCase()}">${u.c.slice(2)}</button>`).join('');
  };
  const elegir = c => { elegida = c === elegida ? null : c; asomada = null; escena()?.elegir(elegida); $$('button', lista).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.u === elegida))); pintar(); };
  const ponerPiso = p => {
    const e = escena(); if (!e) return;
    piso = p; botones.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.piso === p)));
    if (elegida && p && e.unidades.find(u => u.c === elegida).f !== p) { elegida = null; e.elegir(null); }
    e.piso(p || null); listar(); pintar();
  };
  botones.forEach(b => b.addEventListener('click', () => ponerPiso(b.dataset.piso)));
  lista.addEventListener('click', e => { const b = e.target.closest('button'); if (b) elegir(b.dataset.u); });
  return {
    pintar, elegir,
    asomar(u) { if (u !== asomada) { asomada = u; pintar(); } },
    girado() { pista.style.visibility = 'hidden'; },
    salir() { asomada = null; if (elegida) elegir(elegida); escena()?.soltar(); if (piso) ponerPiso(''); }
  };
}
