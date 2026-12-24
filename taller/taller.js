import { crearPortada } from './portada.js';
import { gsap, $, $$, lenis, PERFIL, RESUMEN, TRABAJOS, ESTUDIOS, APTITUDES, MAIL, PROYECTOS as P, IMG, CV, LINKEDIN, TEL, ext, iniciar, quieto, clamp } from '../js/comun.js';
const li = l => l.map(i => `<li>${i}</li>`).join(''), chico = () => innerWidth <= 860, RAIZ = document.documentElement;
const grupo = (l, etiqueta, dato = '') => `<div class="opciones" role="group" aria-label="${etiqueta}">${l.map(([v, t], i) => `<button type="button" ${dato}="${v}" aria-pressed="${!i}">${t}</button>`).join('')}</div>`;
const alElegir = (caja, f) => { const b = $$('button', caja); b.forEach((x, i) => x.addEventListener('click', () => { b.forEach(o => o.setAttribute('aria-pressed', o === x)); f(i, x); })); };

/* ---------- la página ---------- */
const ficha = (p, id) => `<div class="ficha"><h2 id="${id}">${p.nombre}</h2><p>${p.bajada}</p><ul>${li(p.items)}</ul><a class="bt" href="${p.url}" ${ext}>${p.accion}</a></div>`;
const mon = alt => `<div class="mon"><img src="${IMG.escritorio}" width="1360" height="4023" alt="${alt}"></div>`, tel = alt => `<div class="tel"><img src="${IMG.telefono}" width="640" height="5225" alt="${alt}"></div>`;
$('main').innerHTML = `
<section id="inicio"><canvas id="objeto" aria-hidden="true"></canvas><img class="yo" src="${IMG.retrato}" width="540" height="750" alt="Retrato de Santiago Abella" fetchpriority="high">
  <div class="pres"><h1>Santiago<br>Abella</h1><p class="cargo">Licenciado en Dirección de Empresas</p><p class="res">${RESUMEN}</p><div class="acc"><a class="bt" href="${CV}" download>Descargar CV</a><a class="bt lin" href="#contacto">Contactarme</a></div></div></section>
<section id="perfil" aria-label="Perfil"><div>${PERFIL.map(p => `<p>${p}</p>`).join('')}</div></section>
<section id="experiencia"><h2>Experiencia</h2><div class="lista">${TRABAJOS.map((t, i) => `<article class="fila"><h3><button type="button" aria-expanded="false" aria-controls="t${i}"><time>${t.fecha}</time><span class="t">${t.puesto}<span>${t.lugar}</span></span><i class="mas" aria-hidden="true"></i></button></h3><div class="panel" id="t${i}" inert><div><ul>${li(t.items)}</ul></div></div></article>`).join('')}</div></section>
<section id="proyectos"><h2>Proyectos</h2><div class="tarjetas">
  <article class="tarjeta" data-d="chana"><div class="mini" data-lugar><canvas id="escena" aria-hidden="true"></canvas></div><h3><button type="button" aria-haspopup="dialog">${P[0].nombre}</button></h3><p>${P[0].bajada}</p><i class="mas" aria-hidden="true"></i></article>
  <article class="tarjeta" data-d="web"><div class="mini">${mon('')}</div><h3><button type="button" aria-haspopup="dialog">${P[1].nombre}</button></h3><p>${P[1].bajada}</p><i class="mas" aria-hidden="true"></i></article></div></section>
<section id="educacion"><h2>Educación</h2><ol class="lista">${ESTUDIOS.map(e => `<li class="fila"><time>${e.fecha}</time><h3 class="t">${e.titulo}<span>${e.lugar}</span></h3><p>${e.nota}</p></li>`).join('')}</ol></section>
<section id="aptitudes"><h2>Aptitudes</h2><dl class="lista">${APTITUDES.map(a => `<div class="fila"><dt>${a.area}</dt><dd><ul>${li(a.items)}</ul></dd></div>`).join('')}</dl></section>
<section id="contacto" data-tono="oscuro"><h2>Estoy abierto a nuevas oportunidades</h2><div class="pie"><p>Escribime y coordinamos una charla.</p><a class="mail" href="mailto:${MAIL}">${MAIL}</a><div class="acc"><button class="bt lin" type="button" id="copiar">Copiar mail</button><a class="bt lin" href="${LINKEDIN}" ${ext}>LinkedIn</a><p><a href="tel:${TEL.replaceAll(' ', '')}">${TEL}</a><br>Montevideo, Uruguay</p></div></div></section>
<dialog id="d-chana" aria-labelledby="t-chana"><div class="hoja"><div class="lugar3d" data-lugar></div>${ficha(P[0], 't-chana')}<div class="mandos"><p>Arrastrá para girar</p>${grupo([['', 'Todo'], ['PB', 'PB'], ['N1', '1'], ['N2', '2'], ['N3', '3']], 'Elegir piso', 'data-p')}</div><button class="cerrar" type="button" autofocus>Cerrar</button></div></dialog>
<dialog id="d-web" aria-labelledby="t-web"><div class="hoja">${ficha(P[1], 't-web')}<div class="pantallas">${grupo([['0', 'Computadora'], ['1', 'Teléfono']], 'Ver el sitio', 'data-v')}<div class="vistas"><div class="v" data-lenis-prevent tabindex="0" role="group" aria-label="El sitio en computadora, se puede desplazar">${mon('Sitio web de Estudio 21 en computadora')}</div><div class="v" data-lenis-prevent tabindex="0" role="group" aria-label="El sitio en un teléfono, se puede desplazar">${tel('El mismo sitio en un teléfono')}</div></div></div><button class="cerrar" type="button" autofocus>Cerrar</button></div></dialog>`;
$('[data-cv]').href = CV; if (quieto) RAIZ.classList.add('quieto');

/* ---------- Experiencia: al tocar un trabajo se ven sus tareas, de a uno ---------- */
const filas = $$('#experiencia .fila');
filas.forEach(f => $('button', f).addEventListener('click', () => { const abrir = !f.classList.contains('si'); filas.forEach(o => { const s = o === f && abrir; o.classList.toggle('si', s); $('button', o).setAttribute('aria-expanded', s); $('.panel', o).inert = !s; }); }));
$('#copiar').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(MAIL); b.textContent = 'Copiado'; } catch { b.textContent = 'No se pudo copiar'; } setTimeout(() => { b.textContent = 'Copiar mail'; }, 1800); };

iniciar();

/* ---------- barra ---------- */
const barra = $('header'), sIni = $('#inicio'), sCon = $('#contacto'), acc = $('.pres .acc'), visto = e => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
{ const m = $('.abrir'), menu = v => { barra.classList.toggle('menu', v); m.setAttribute('aria-expanded', v); m.textContent = v ? 'Cerrar' : 'Menú'; RAIZ.style.overflow = v ? 'hidden' : ''; };
  m.onclick = () => menu(!barra.classList.contains('menu')); $$('nav a').forEach(a => a.addEventListener('click', () => menu(false))); addEventListener('keydown', e => { if (e.key === 'Escape' && barra.classList.contains('menu')) { menu(false); m.focus(); } }); matchMedia('(min-width: 861px)').addEventListener('change', () => menu(false)); }
gsap.ticker.add(() => { barra.classList.toggle('oscuro', sCon.getBoundingClientRect().top <= 36); barra.classList.toggle('con-cv', acc.getBoundingClientRect().bottom < 60); barra.classList.toggle('sola', scrollY > innerHeight * .6); });

/* ---------- modo oscuro (el principal) y claro: recuerda lo que se elige ---------- */
const temaB = $('.tema'), noche = () => RAIZ.dataset.tema === 'oscuro', conTema = [];
const tema = t => { RAIZ.dataset.tema = t; temaB.setAttribute('aria-label', noche() ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'); temaB.title = temaB.getAttribute('aria-label'); $('meta[name=theme-color]').content = noche() ? '#181d24' : '#eff1f3'; conTema.forEach(f => f(noche())); };
let elegido = RAIZ.dataset.tema;   // aparte, porque la transición aplica el cambio un instante después del click
temaB.onclick = () => { elegido = elegido === 'oscuro' ? 'claro' : 'oscuro'; const t = elegido; try { localStorage.setItem('tema', t); } catch { /* sin memoria, igual cambia */ } if (!quieto && document.startViewTransition) document.startViewTransition(() => tema(t)).ready.catch(() => {}); else tema(t); };

/* ---------- portada: el objeto 3D ---------- */
const lentos = () => { let n = 0; return ms => { n = ms > 24 && ms < 200 ? n + 1 : Math.max(0, n - 2); return n > 45 && !(n = 0); }; };
let portada = null, escena = null, abierto = null;
try { portada = crearPortada($('#objeto'), { quieto }); portada.medir(); conTema.push(v => portada.noche(v)); } catch (e) { console.error(e); }
tema(RAIZ.dataset.tema);
{ const lento = lentos(); gsap.ticker.add((_, ms) => { if (!portada || abierto || !visto(sIni)) return; portada.cuadro(Math.min(ms, 50) / 1000, clamp(scrollY / innerHeight)); if (lento(ms)) portada.aliviar(); });
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const x = e.clientX / innerWidth * 2 - 1, y = e.clientY / innerHeight * 2 - 1; portada?.raton(x, y); escena?.raton(x, y); });
  sIni.addEventListener('click', e => { if (!e.target.closest('a, button')) portada?.girar(); }); }

/* ---------- Proyectos: la miniatura crece hasta llenar la pantalla ---------- */
/* th: giro, el: altura de la cámara, r: distancia, x/y: corrimiento en pantalla */
const lienzo = $('#escena'), MINI = { th: .8, el: .3, r: 80, ly: 5.5, x: 0, y: .02, fov: 30, obra: 1, luz: 0, dia: 1, plano: 0 }, GRANDE = () => chico() ? { r: 146, x: 0, y: -.24, fov: 30 } : { r: 76 * clamp(1.6 / (innerWidth / innerHeight), 1, 1.5), x: .17, y: 0, fov: 30 }, E = { ...MINI };
/** La misma imagen que muestra la tarjeta, pero dibujada en la pantalla completa: así el paso no se nota. */
const comoTarjeta = r => ({ r: MINI.r, fov: 2 * Math.atan(Math.tan(MINI.fov * Math.PI / 360) * innerHeight / r.height) * 180 / Math.PI, x: (r.left + r.width / 2 - innerWidth / 2) / innerWidth, y: (r.top + r.height / 2 + MINI.y * r.height - innerHeight / 2) / innerHeight });
const recorte = r => `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px)`, LLENO = 'inset(0px 0px 0px 0px)', dur = quieto ? 0 : .95;
const mudar = (a, e) => { a.append(lienzo); if (!escena) return; Object.assign(E, e); escena.medir(); escena.saltar(E); escena.cuadro(E, .016); };
const chana = (() => { const d = $('#d-chana'), ps = $$('[data-p]', d), sup = $('.lugar3d', d); let x = null; alElegir($('.mandos', d), (_, b) => escena?.piso(b.dataset.p || null));
  sup.addEventListener('pointerdown', e => { x = e.clientX; sup.setPointerCapture(e.pointerId); }); sup.addEventListener('pointermove', e => { if (x === null) return; E.th += (x - e.clientX) * .006; x = e.clientX; }); for (const t of ['pointerup', 'pointercancel']) sup.addEventListener(t, () => { x = null; });
  return { quieta: () => x !== null, antes(r) { mudar(sup, comoTarjeta(r)); }, abre() { gsap.to(E, { ...GRANDE(), duration: dur * 1.15, ease: 'power3.inOut' }); }, cierra(r) { ps[0].click(); gsap.killTweensOf(E); gsap.to(E, { ...comoTarjeta(r), duration: dur * .9, ease: 'power3.inOut' }); }, despues() { const { r, x, y, fov } = MINI; mudar($('.tarjeta .mini'), { r, x, y, fov }); } }; })();
const web = (() => { const d = $('#d-web'), vs = $$('.v', d), ver = i => vs.forEach((v, j) => { v.classList.toggle('si', i === j); v.inert = i !== j; }), grande = $('.mon', d), chica = $('.mini .mon'); ver(0); alElegir($('.opciones', d), ver);
  const de = () => { const a = chica.getBoundingClientRect(), b = grande.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, scale: a.width / b.width, transformOrigin: '0 0' }; }, inicio = () => { $('.opciones button', d).click(); vs[0].scrollTop = 0; };
  return { antes: inicio, abre() { if (!quieto) gsap.from(grande, { ...de(), duration: dur, ease: 'power3.inOut', clearProps: 'transform' }); }, cierra() { inicio(); gsap.to(grande, { ...de(), duration: dur * .9, ease: 'power3.inOut' }); }, despues() { gsap.set(grande, { clearProps: 'all' }); } }; })();
$$('.tarjeta').forEach(t => { const d = $('#d-' + t.dataset.d), hoja = $('.hoja', d), mini = $('.mini', t), z = { chana, web }[t.dataset.d], extra = $$('.ficha, .mandos, .pantallas > .opciones, .cerrar', d); let cerrando = false;
  t.addEventListener('click', () => { if (abierto) return; const r = mini.getBoundingClientRect(); abierto = d; lenis?.stop(); RAIZ.style.overflow = 'hidden'; d.showModal(); z.antes(r); mini.style.visibility = 'hidden';
    gsap.fromTo(hoja, { clipPath: recorte(r) }, { clipPath: LLENO, duration: dur, ease: 'power3.inOut' }); if (!quieto) gsap.fromTo(extra, { opacity: 0 }, { opacity: 1, duration: .6, delay: .7, clearProps: 'opacity' }); z.abre(); });
  const cerrar = () => { if (cerrando) return; cerrando = true; const r = mini.getBoundingClientRect(); gsap.killTweensOf(extra); gsap.to(extra, { opacity: 0, duration: quieto ? 0 : .2 }); z.cierra(r);
    gsap.to(hoja, { clipPath: recorte(r), duration: dur * .9, ease: 'power3.inOut', overwrite: true, onComplete: () => { z.despues(); mini.style.visibility = ''; d.close(); $('h3 button', t).focus({ preventScroll: true }); gsap.set([hoja, ...extra], { clearProps: 'clipPath,opacity' }); RAIZ.style.overflow = ''; lenis?.start(); abierto = null; cerrando = false; } }); };
  d.addEventListener('cancel', e => { e.preventDefault(); cerrar(); }); $('.cerrar', d).addEventListener('click', cerrar); });
/* El modelo pesa: se carga después de la portada, cuando la página ya está quieta. */
setTimeout(async () => { try { const { crearEscena } = await import('./escena.js'), s = await crearEscena(lienzo, { chico: chico(), quieto }); s.medir(); s.saltar(E); s.noche(noche()); conTema.push(v => s.noche(v)); s.cuadro(E, .016); await s.calentar(); if (abierto?.id === 'd-chana') Object.assign(E, GRANDE()); escena = s; s.medir(); s.saltar(E); lienzo.classList.add('ok'); } catch (e) { console.error(e); RAIZ.classList.add('sin3d'); } }, 2000);
{ const lento = lentos(); gsap.ticker.add((_, ms) => { if (!escena || !(abierto?.id === 'd-chana' || !abierto && visto(lienzo))) return; const dt = Math.min(ms, 50) / 1000; if (!quieto && !chana.quieta()) E.th += dt * .07; escena.cuadro(E, dt); if (lento(ms)) escena.aliviar(); }); }
let ancho = innerWidth; addEventListener('resize', () => { if (chico() && ancho === innerWidth) return; ancho = innerWidth; portada?.medir(); escena?.medir(); if (abierto?.id === 'd-chana') Object.assign(E, GRANDE()); });

if (!quieto) gsap.from([$('.yo'), ...$('.pres').children], { opacity: 0, duration: 1.1, stagger: .08, ease: 'power2.out', delay: .15 });
