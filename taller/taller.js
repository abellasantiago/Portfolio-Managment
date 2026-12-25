import { crearHilos } from './hilos.js';
import { gsap, $, $$, lenis, PERFIL, RESUMEN, TRABAJOS, ESTUDIOS, APTITUDES, MAIL, PROYECTOS as P, IMG, CV, LINKEDIN, TEL, ext, iniciar, quieto, clamp } from '../js/comun.js';
const li = l => l.map(i => `<li>${i}</li>`).join(''), chico = () => innerWidth <= 860, RAIZ = document.documentElement;
const grupo = (l, etiqueta, dato = '') => `<div class="opciones" role="group" aria-label="${etiqueta}">${l.map(([v, t], i) => `<button type="button" ${dato}="${v}" aria-pressed="${!i}">${t}</button>`).join('')}</div>`;
const alElegir = (caja, f) => { const b = $$('button', caja); b.forEach((x, i) => x.addEventListener('click', () => { b.forEach(o => o.setAttribute('aria-pressed', o === x)); f(i, x); })); };

/* ---------- la página ---------- */
const letras = t => [...t].map(c => `<span>${c}</span>`).join(''), palabras = t => t.split(' ').map(w => `<span class="pal">${w}</span>`).join(' ');

const ficha = (p, id) => `<div class="ficha"><h2 id="${id}">${p.nombre}</h2><p>${p.bajada}</p><ul>${li(p.items)}</ul><a class="bt" href="${p.url}" ${ext}>${p.accion}</a></div>`;
/** Una Mac y un celular con el sitio adentro. En la tarjeta se recorren solos; en la ventana se desplazan. */
const canto = n => Array.from({ length: n }, (_, i) => `<i class="canto" style="--k:${i + 1}"></i>`).join('');
const pantalla = (src, w, h, alt, usar) => `<div class="pantalla"${usar ? ` data-lenis-prevent tabindex="0" role="group" aria-label="${alt}, se puede desplazar"` : ''}><img src="${src}" width="${w}" height="${h}" alt="${usar ? alt : ''}"></div>`;
const equipo = usar => `<div class="equipo"><div class="giro"><div class="mac"><div class="base">${canto(7)}<i class="mesa"></i></div><div class="tapa">${canto(3)}<div class="marco">${pantalla(IMG.escritorio, 1360, 4023, 'Sitio web de Estudio 21 en computadora', usar)}</div></div></div><div class="celu">${canto(5)}<div class="marco">${pantalla(IMG.telefono, 640, 5225, 'El mismo sitio en un teléfono', usar)}</div></div></div></div>`;
const tarjeta = (d, p, mini) => `<article class="tarjeta" data-d="${d}"><div class="mini"${d === 'chana' ? ' data-lugar' : ''}>${mini}</div><div class="rotulo"><h3><button type="button" aria-haspopup="dialog">${p.nombre}</button></h3><p>${p.bajada}</p><i class="mas" aria-hidden="true"></i></div></article>`;

$('main').innerHTML = `
<section id="inicio"><img class="yo" src="${IMG.retrato}" width="460" height="460" alt="Retrato de Santiago Abella" fetchpriority="high">
  <div class="pres"><h1 aria-label="Santiago Abella"><span aria-hidden="true">${letras('Santiago')}<br>${letras('Abella')}</span></h1><p class="cargo">Licenciado en Dirección de Empresas</p><p class="res">${RESUMEN}</p><div class="acc"><a class="bt" href="${CV}" download>Descargar CV</a><a class="bt lin" href="#contacto">Contactarme</a></div></div></section>
<section id="perfil" aria-label="Perfil"><div>${PERFIL.map(p => `<p>${palabras(p)}</p>`).join('')}</div></section>
<section id="experiencia"><h2>Experiencia</h2><div class="lista">${TRABAJOS.map((t, i) => `<article class="fila"><h3><button type="button" aria-expanded="false" aria-controls="t${i}"><time>${t.fecha}</time><span class="t">${t.puesto}<span>${t.lugar}</span></span><i class="mas" aria-hidden="true"></i></button></h3><div class="panel" id="t${i}" inert><div><ul>${li(t.items)}</ul></div></div></article>`).join('')}</div></section>
<section id="proyectos"><h2>Proyectos</h2><div class="tarjetas">${tarjeta('chana', P[0], '<canvas id="escena" aria-hidden="true"></canvas>')}${tarjeta('web', P[1], equipo(false))}</div></section>
<section id="educacion"><h2>Educación</h2><ol class="lista">${ESTUDIOS.map(e => `<li class="fila"><time>${e.fecha}</time><h3 class="t">${e.titulo}<span>${e.lugar}${e.nota ? `. ${e.nota}` : ''}</span></h3></li>`).join('')}</ol></section>
<section id="aptitudes"><h2>Aptitudes</h2><dl class="renglones">${APTITUDES.map(a => `<div class="renglon"><dt>${a.area}</dt><dd><ul>${a.items.map(t => `<li><span>${t}</span></li>`).join('')}</ul></dd></div>`).join('')}</dl></section>
<section id="contacto"><h2>Estoy abierto a nuevas oportunidades</h2><div class="pie"><p>Escribime y coordinamos una charla.</p><a class="mail" href="mailto:${MAIL}">${MAIL}</a><div class="acc"><button class="bt lin" type="button" id="copiar">Copiar mail</button><a class="bt lin" href="${LINKEDIN}" ${ext}>LinkedIn</a><p><a href="tel:${TEL.replaceAll(' ', '')}">${TEL}</a><br>Montevideo, Uruguay</p></div></div></section>
<dialog id="d-chana" aria-labelledby="t-chana"><div class="hoja"><div class="lugar3d" data-lugar></div>${ficha(P[0], 't-chana')}<div class="mandos"><p>Arrastrá para girar</p>${grupo([['', 'Todo'], ['PB', 'PB'], ['N1', '1'], ['N2', '2'], ['N3', '3']], 'Elegir piso', 'data-p')}</div><button class="cerrar" type="button" autofocus>Cerrar</button></div></dialog>
<dialog id="d-web" aria-labelledby="t-web"><div class="hoja">${ficha(P[1], 't-web')}<div class="estudio">${equipo(true)}</div><p class="ayuda">Desplazá dentro de cualquiera de las pantallas</p><button class="cerrar" type="button" autofocus>Cerrar</button></div></dialog>`;
$('[data-cv]').href = CV; if (quieto) RAIZ.classList.add('quieto');

/* ---------- Experiencia: al tocar un trabajo se ven sus tareas, de a uno ---------- */
const filas = $$('#experiencia .fila');
filas.forEach(f => $('button', f).addEventListener('click', () => { const abrir = !f.classList.contains('si'); filas.forEach(o => { const s = o === f && abrir; o.classList.toggle('si', s); $('button', o).setAttribute('aria-expanded', s); $('.panel', o).inert = !s; }); }));
$('#copiar').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(MAIL); b.textContent = 'Copiado'; } catch { b.textContent = 'No se pudo copiar'; } setTimeout(() => { b.textContent = 'Copiar mail'; }, 1800); };

iniciar();

/* ---------- barra ---------- */
const barra = $('header'), secciones = $$('main > section'), sIni = $('#inicio'), sCon = $('#contacto'), acc = $('.pres .acc'), visto = e => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
{ const m = $('.abrir'), menu = v => { barra.classList.toggle('menu', v); m.setAttribute('aria-expanded', v); m.textContent = v ? 'Cerrar' : 'Menú'; RAIZ.style.overflow = v ? 'hidden' : ''; };
  m.onclick = () => menu(!barra.classList.contains('menu')); $$('nav a').forEach(a => a.addEventListener('click', () => menu(false))); addEventListener('keydown', e => { if (e.key === 'Escape' && barra.classList.contains('menu')) { menu(false); m.focus(); } }); matchMedia('(min-width: 861px)').addEventListener('change', () => menu(false)); }
gsap.ticker.add(() => { barra.classList.toggle('oscuro', sCon.getBoundingClientRect().top <= 36); barra.classList.toggle('con-cv', acc.getBoundingClientRect().bottom < 60); barra.classList.toggle('fondo', scrollY > 40); barra.classList.toggle('sola', scrollY > innerHeight * .6); });

/* ---------- modo oscuro (el principal) y claro: recuerda lo que se elige ---------- */
const temaB = $('.tema'), noche = () => RAIZ.dataset.tema === 'oscuro', conTema = [];
const tema = t => { RAIZ.dataset.tema = t; temaB.setAttribute('aria-label', noche() ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'); temaB.title = temaB.getAttribute('aria-label'); $('meta[name=theme-color]').content = noche() ? '#23282f' : '#d3d1cd'; conTema.forEach(f => f(noche())); };
let elegido = RAIZ.dataset.tema;   // aparte, porque la transición aplica el cambio un instante después del click
temaB.onclick = () => { elegido = elegido === 'oscuro' ? 'claro' : 'oscuro'; const t = elegido; try { localStorage.setItem('tema', t); } catch { /* sin memoria, igual cambia */ }
  if (quieto || !document.startViewTransition) return tema(t);
  const b = temaB.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, radio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));   // el modo nuevo se abre en círculo desde el botón
  document.startViewTransition(() => tema(t)).ready.then(() => RAIZ.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radio}px at ${x}px ${y}px)`] }, { duration: 750, easing: 'cubic-bezier(.6, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {}); };

/* ---------- el cursor: una sola lectura para todo lo que reacciona ---------- */
const raton = { x: -9999, y: -9999, hay: false }, conRaton = matchMedia('(hover: hover) and (pointer: fine)').matches && !quieto;
let hilos = null, renglones = () => null, escena = null, abierto = null;
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; Object.assign(raton, { x: e.clientX, y: e.clientY, hay: true }); const x = e.clientX / innerWidth * 2 - 1, y = e.clientY / innerHeight * 2 - 1; abierto ? hilos?.raton(null) : hilos?.raton(x, y); escena?.raton(x, y); });
RAIZ.addEventListener('pointerleave', () => { Object.assign(raton, { x: -9999, y: -9999, hay: false }); hilos?.raton(null); });

/* ---------- los hilos 3D: una sección, una forma ---------- */
const lentos = () => { let n = 0; return ms => { n = ms > 24 && ms < 200 ? n + 1 : Math.max(0, n - 2); return n > 45 && !(n = 0); }; };
/** En qué sección está la página: 0 en la portada, 1,5 a mitad de camino entre la segunda y la tercera. */
const conOndas = [$('#experiencia'), $('#educacion')], falta = s => Math.max(0, Math.min(1.5, s.getBoundingClientRect().bottom / innerHeight - 1));
const posicion = () => { const h = innerHeight; for (let i = secciones.length - 1; i > 0; i--) { const t = secciones[i].getBoundingClientRect().top; if (t <= 0) return i; if (t < h) return i - t / h; } return 0; };
try { hilos = crearHilos($('#hilos'), { foto: IMG.retrato, quieto }); hilos.medir(); conTema.push(v => hilos.noche(v)); RAIZ.classList.add('con3d'); } catch (e) { console.error(e); }
tema(RAIZ.dataset.tema);
{ const lento = lentos(); gsap.ticker.add((_, ms) => { if (!hilos || abierto) return; hilos.cuadro(Math.min(ms, 50) / 1000, posicion(), scrollY / innerHeight, filas.some(f => f.classList.contains('si')), renglones(), conOndas.map(falta)); if (lento(ms)) hilos.aliviar(); });
  addEventListener('click', e => { if (!abierto && !e.target.closest('a, button, .tarjeta, dialog')) hilos?.onda(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); }); }

/* ---------- lo que se enciende al llegar: títulos, años y aptitudes ---------- */
{ const o = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vista'); o.unobserve(e.target); } }), { threshold: .25 }); $$('section > h2, .fila, .renglon').forEach(e => o.observe(e)); }
/* Perfil se lee a medida que se baja */
{ const s = $('#perfil'), w = $$('.pal', s); let n = -1; gsap.ticker.add(() => { const h = innerHeight, k = quieto ? w.length : Math.round(clamp((h * .72 - s.getBoundingClientRect().top) / (h * .68)) * w.length); if (k === n) return; n = k; w.forEach((e, i) => e.classList.toggle('on', i < k)); }); }

if (conRaton) {
  /* El nombre: las letras cercanas al cursor engordan y se ensanchan */
  const h1 = $('h1'), ls = $$('h1 > span > span').map(e => ({ e, x: 0, y: 0, v: 0 }));
  const medirLetras = () => { ls.forEach(l => l.e.removeAttribute('style')); const b = h1.getBoundingClientRect(); ls.forEach(l => { const r = l.e.getBoundingClientRect(); l.x = r.left + r.width / 2 - b.left; l.y = r.top + r.height / 2 - b.top; l.v = 0; }); }; document.fonts.ready.then(medirLetras); addEventListener('resize', medirLetras);
  gsap.ticker.add((_, ms) => { if (abierto || scrollY > innerHeight) return; const b = h1.getBoundingClientRect(), R = b.height * .55, k = 1 - Math.exp(-ms / 110);
    for (const l of ls) { const d = Math.hypot(raton.x - b.left - l.x, raton.y - b.top - l.y) / R, a = Math.exp(-d * d); if (Math.abs(a - l.v) < .004) continue; l.v += (a - l.v) * k; l.e.style.fontVariationSettings = `"wght" ${Math.round(560 + 240 * l.v)}, "wdth" ${(108 + 17 * l.v).toFixed(1)}`; } });

  /* Las líneas de las listas se encienden donde pasa el cursor */
  const lineas = $$('.fila'); gsap.ticker.add(() => { if (abierto) return; for (const f of lineas) { const r = f.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; const v = clamp(1 - Math.abs(raton.y - r.top) / 220).toFixed(2); if (f.dataset.v !== v) { f.dataset.v = v; f.style.setProperty('--lv', v); } if (v > 0) f.style.setProperty('--lx', `${raton.x - r.left}px`); } });

  /* Los botones se acercan apenas al cursor */
  $$('.acc .bt').forEach(b => { const x = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3' }); b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .28); y((e.clientY - r.top - r.height / 2) * .35); }); b.addEventListener('pointerleave', () => { x(0); y(0); }); });
}

/** Inclina una caja hacia el cursor: escribe --rx y --ry (de -1 a 1) y --mx, --my (dónde está el cursor adentro). */
const inclinar = (caja, zona = caja) => { const s = { x: 0, y: 0, ax: 0, ay: 0 }; if (!conRaton) return s;
  zona.addEventListener('pointermove', e => { const r = zona.getBoundingClientRect(); s.ax = clamp((e.clientX - r.left) / r.width) * 2 - 1; s.ay = clamp((e.clientY - r.top) / r.height) * 2 - 1; caja.style.setProperty('--mx', `${(s.ax + 1) * 50}%`); caja.style.setProperty('--my', `${(s.ay + 1) * 50}%`); });
  zona.addEventListener('pointerleave', () => { s.ax = s.ay = 0; });
  gsap.ticker.add((_, ms) => { const k = 1 - Math.exp(-ms / 130), dx = s.ax - s.x, dy = s.ay - s.y; if (Math.abs(dx) + Math.abs(dy) < .002) return; s.x += dx * k; s.y += dy * k; caja.style.setProperty('--ry', s.x.toFixed(3)); caja.style.setProperty('--rx', s.y.toFixed(3)); }); return s; };

/* ---------- Aptitudes: cada palabra flota sobre el hilo de su área y se mueve con él ---------- */
{ const s = $('#aptitudes'), filasA = $$('.renglon', s).map(e => ({ e, y: 0 })), palabrasA = filasA.flatMap(({ e }, f) => $$('dt, li', e).map(li => ({ e: li, f, x: 0, y: 0, v: 0 }))); let desde = 0;
  const medir = () => { desde = s.getBoundingClientRect().top; filasA.forEach(r => { r.y = r.e.getBoundingClientRect().bottom - desde; }); palabrasA.forEach(p => { p.e.style.transform = ''; const r = p.e.getBoundingClientRect(); p.x = r.left + r.width / 2; p.y = r.top + r.height / 2 - desde; }); };
  document.fonts.ready.then(medir); addEventListener('resize', medir); new ResizeObserver(medir).observe(s);
  renglones = () => { const t = s.getBoundingClientRect().top; return filasA.map(r => r.y + t); };
  if (!quieto) gsap.ticker.add((tiempo, ms) => { if (abierto || !visto(s)) return; const t = s.getBoundingClientRect().top, k = 1 - Math.exp(-ms / 120), angosto = chico();
    palabrasA.forEach((p, i) => { const d = Math.hypot((raton.x - p.x) / 170, (raton.y - p.y - t) / 70), a = Math.exp(-d * d); p.v += (a - p.v) * k;
      const y = angosto || !hilos ? Math.sin(tiempo * .9 + i * 1.7) * 2.5 : hilos.altura(p.f, p.x), giro = angosto || !hilos ? 0 : Math.atan2(hilos.altura(p.f, p.x + 50) - hilos.altura(p.f, p.x - 50), 100) * .7;
      p.e.style.transform = `translate3d(0, ${(y - p.v * 15).toFixed(2)}px, 0) rotate(${giro.toFixed(4)}rad) scale(${(1 + p.v * .1).toFixed(3)})`; p.e.style.setProperty('--v', p.v.toFixed(2)); }); }); }

/* ---------- Proyectos: la miniatura crece hasta llenar la pantalla ---------- */
/* th: giro, el: altura de la cámara, r: distancia, x/y: corrimiento en pantalla */
const lienzo = $('#escena'), MINI = { th: .8, el: .3, r: 84, ly: 5.5, x: 0, y: -.09, fov: 30 }, GRANDE = () => chico() ? { r: 146, x: 0, y: -.24, fov: 30 } : { r: 76 * clamp(1.6 / (innerWidth / innerHeight), 1, 1.5), x: .17, y: 0, fov: 30 }, E = { ...MINI };
/** La misma imagen que muestra la tarjeta, pero dibujada en la pantalla completa: así el paso no se nota. */
const comoTarjeta = r => ({ r: MINI.r, fov: 2 * Math.atan(Math.tan(MINI.fov * Math.PI / 360) * innerHeight / r.height) * 180 / Math.PI, x: (r.left + r.width / 2 - innerWidth / 2) / innerWidth, y: (r.top + r.height / 2 + MINI.y * r.height - innerHeight / 2) / innerHeight });
const recorte = r => `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 28px)`, LLENO = 'inset(0px 0px 0px 0px round 0px)', dur = quieto ? 0 : .95;
const mudar = (a, e) => { a.append(lienzo); if (!escena) return; Object.assign(E, e); escena.medir(); escena.saltar(E); escena.cuadro(E, .016); };
const chana = (() => { const d = $('#d-chana'), ps = $$('[data-p]', d), sup = $('.lugar3d', d); let x = null; alElegir($('.mandos', d), (_, b) => escena?.piso(b.dataset.p || null));
  sup.addEventListener('pointerdown', e => { x = e.clientX; sup.setPointerCapture(e.pointerId); }); sup.addEventListener('pointermove', e => { if (x === null) return; E.th += (x - e.clientX) * .006; x = e.clientX; }); for (const t of ['pointerup', 'pointercancel']) sup.addEventListener(t, () => { x = null; });
  return { quieta: () => x !== null, antes(r) { mudar(sup, comoTarjeta(r)); }, abre() { gsap.to(E, { ...GRANDE(), duration: dur * 1.15, ease: 'power3.inOut' }); }, cierra(r) { ps[0].click(); gsap.killTweensOf(E); gsap.to(E, { ...comoTarjeta(r), duration: dur * .9, ease: 'power3.inOut' }); }, despues() { const { r, x, y, fov } = MINI; mudar($('.tarjeta .mini'), { r, x, y, fov }); } }; })();
const web = (() => { const d = $('#d-web'), grande = $('.equipo', d), chica = $('.mini .equipo'), ps = $$('.pantalla', d), fotos = $$('.pantalla img', chica), paseo = { v: 0 }; let manda = null, suelta = 0, rueda = false, va = 0;
  inclinar(grande, $('.hoja', d));
  /* En la tarjeta, las dos pantallas recorren el sitio solas */
  const llevar = v => fotos.forEach(f => { f.style.transform = `translate3d(0, ${-v * Math.max(0, f.offsetHeight - f.parentElement.offsetHeight)}px, 0)`; });
  const paseando = quieto ? null : gsap.timeline({ repeat: -1, repeatDelay: 1.5, paused: true, onUpdate: () => llevar(paseo.v) }).to(paseo, { v: .26, duration: 5, ease: 'sine.inOut' }, 1.5).to(paseo, { v: .62, duration: 7, ease: 'sine.inOut' }, '+=1.2').to(paseo, { v: 0, duration: 5, ease: 'sine.inOut' }, '+=1.2');
  if (paseando) new IntersectionObserver(([e]) => { e.isIntersecting ? paseando.play() : paseando.pause(); }).observe(chica);
  /* En la ventana, desplazar una mueve la otra a la misma altura del sitio */
  const alto = p => p.scrollHeight - p.clientHeight, poner = v => ps.forEach(p => { p.scrollTop = v * alto(p); });
  ps.forEach((p, i) => p.addEventListener('scroll', () => { const o = ps[1 - i]; if (rueda || manda && manda !== p) return; manda = p; clearTimeout(suelta); suelta = setTimeout(() => { manda = null; }, 140); o.scrollTop = p.scrollTop / alto(p) * alto(o); }));
  /* La rueda, sobre cualquiera de los dos aparatos, recorre ambos; con el dedo o las teclas se desplaza cada pantalla */
  const andar = () => { const v = ps[0].scrollTop / alto(ps[0]), n = quieto || Math.abs(va - v) * alto(ps[0]) < 6 ? va : v + (va - v) * .2; poner(n); if (n === va) { gsap.ticker.remove(andar); setTimeout(() => { rueda = false; }, 60); } };
  $('.estudio', d).addEventListener('wheel', e => { if (e.ctrlKey) return; e.preventDefault(); if (!rueda) { rueda = true; va = ps[0].scrollTop / alto(ps[0]); gsap.ticker.add(andar); } else if (Math.abs(va * alto(ps[0]) - ps[0].scrollTop) < 1) gsap.ticker.add(andar); va = clamp(va + e.deltaY * (e.deltaMode ? 24 : 1) / alto(ps[0])); }, { passive: false });
  const de = () => { const a = chica.getBoundingClientRect(), b = grande.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, scale: a.width / b.width, transformOrigin: '0 0' }; };
  return { antes() { paseando?.pause(); poner(paseo.v); }, abre() { if (!quieto) gsap.from(grande, { ...de(), duration: dur, ease: 'power3.inOut', clearProps: 'transform' }); }, cierra() { const v = ps[0].scrollTop / alto(ps[0]); llevar(v); gsap.to(grande, { ...de(), duration: dur * .9, ease: 'power3.inOut' }); },
    despues() { gsap.set(grande, { clearProps: 'all' }); if (paseando) gsap.to(fotos, { y: 0, duration: 1.4, ease: 'power2.inOut', onComplete: () => paseando.restart() }); else llevar(0); } }; })();
$$('.tarjeta').forEach(t => { const d = $('#d-' + t.dataset.d), hoja = $('.hoja', d), mini = $('.mini', t), z = { chana, web }[t.dataset.d], extra = $$('.ficha, .mandos, .ayuda, .cerrar', d), giro = inclinar(t); let cerrando = false;
  if (t.dataset.d === 'chana') t.addEventListener('pointermove', () => { if (!abierto) E.el = .3 + giro.ay * .12; });
  t.addEventListener('click', () => { if (abierto) return; t.classList.add('plana'); const r = mini.getBoundingClientRect(); abierto = d; lenis?.stop(); RAIZ.style.overflow = 'hidden'; d.showModal(); z.antes(r); mini.style.visibility = 'hidden';
    gsap.fromTo(hoja, { clipPath: recorte(r) }, { clipPath: LLENO, duration: dur, ease: 'power3.inOut' }); if (!quieto) gsap.fromTo(extra, { opacity: 0 }, { opacity: 1, duration: .6, delay: .7, clearProps: 'opacity' }); z.abre(); });
  const cerrar = () => { if (cerrando) return; cerrando = true; const r = mini.getBoundingClientRect(); gsap.killTweensOf(extra); gsap.to(extra, { opacity: 0, duration: quieto ? 0 : .2 }); z.cierra(r);
    gsap.to(hoja, { clipPath: recorte(r), duration: dur * .9, ease: 'power3.inOut', overwrite: true, onComplete: () => { z.despues(); mini.style.visibility = ''; d.close(); t.classList.remove('plana'); $('h3 button', t).focus({ preventScroll: true }); gsap.set([hoja, ...extra], { clearProps: 'clipPath,opacity' }); RAIZ.style.overflow = ''; lenis?.start(); abierto = null; cerrando = false; } }); };
  d.addEventListener('cancel', e => { e.preventDefault(); cerrar(); }); $('.cerrar', d).addEventListener('click', cerrar); });
/* El modelo pesa: se carga después de la portada, cuando la página ya está quieta. */
setTimeout(async () => { try { const { crearEscena } = await import('./escena.js'), s = await crearEscena(lienzo, { chico: chico(), quieto }); s.medir(); s.saltar(E); s.noche(noche()); conTema.push(v => s.noche(v)); s.cuadro(E, .016); await s.calentar(); if (abierto?.id === 'd-chana') Object.assign(E, GRANDE()); escena = s; s.medir(); s.saltar(E); lienzo.classList.add('ok'); } catch (e) { console.error(e); RAIZ.classList.add('sin3d'); } }, 2600);
{ const lento = lentos(); gsap.ticker.add((_, ms) => { if (!escena || !(abierto?.id === 'd-chana' || !abierto && visto(lienzo))) return; const dt = Math.min(ms, 50) / 1000; if (!quieto && !chana.quieta()) E.th += dt * .07; escena.cuadro(E, dt); if (lento(ms)) escena.aliviar(); }); }
let ancho = innerWidth; addEventListener('resize', () => { if (chico() && ancho === innerWidth) return; ancho = innerWidth; hilos?.medir(); escena?.medir(); if (abierto?.id === 'd-chana') Object.assign(E, GRANDE()); });

if (!quieto) gsap.from([...$('.pres').children].slice(1), { opacity: 0, duration: 1, stagger: .1, ease: 'power2.out', delay: .5 });
