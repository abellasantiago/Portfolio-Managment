/* El contenido real del portfolio, una sola vez, para la sala y las demos. */
/** Carpeta assets, válida desde cualquier versión del sitio. */
export const A = new URL('../assets/', import.meta.url).href;
export const PERFIL = [
  'Soy Licenciado en Dirección de Empresas. Trabajo en la administración de Estudio\u00a021, y me encargo de hacer la facturación de un laboratorio de anatomía patológica.',
  'También estudié desarrollo de software, y lo aplico en mi trabajo de todos los días.'
];
export const RESUMEN = 'Administración, control financiero y gestión de proyectos, con formación en programación.';
export const TRABAJOS = [
  { fecha: '2023 a hoy', puesto: 'Responsable de Administración y Gestión de Obras', lugar: 'Estudio 21, arquitectura', items: [
    'Administro varias obras en simultáneo y coordino plazos, documentación y prioridades.',
    'Diseñé los sistemas de seguimiento en Excel para el control presupuestario y la trazabilidad de los gastos.',
    'Gestiono compras y materiales: cotización, selección de proveedores y seguimiento de pedidos.',
    'Soy el nexo entre dirección, obra y proveedores.',
    'Desarrollé el sitio web del estudio y el showroom 3D de Chaná I.'] },
  { fecha: '2022 a hoy', puesto: 'Administración y Facturación', lugar: 'Laboratorio Carmen Álvarez, anatomía patológica y ginecológica', items: [
    'Cargo y controlo las órdenes de estudio en el sistema del laboratorio.',
    'Facturo y gestiono la cobranza a mutualistas de todo el país.'] },
  { fecha: '2018 a 2022', puesto: 'Gestión de Portafolio de Inversiones', lugar: 'Actividad independiente, mercados de activos digitales', items: [
    'Administré un portafolio propio con criterios de diversificación.',
    'Analicé mercado y valuación de activos para decidir compras y ventas.',
    'Gestioné el riesgo en contextos de alta volatilidad, con límites de exposición y seguimiento continuo.'] }
];
export const ESTUDIOS = [
  { titulo: 'Tecnicatura en Desarrollo de Software', lugar: 'Universidad Católica del Uruguay', nota: 'Cursado parcial', fecha: '2025 a 2026' },
  { titulo: 'Licenciatura en Dirección de Empresas', lugar: 'Universidad Católica del Uruguay', nota: 'Título obtenido', fecha: '2016 a 2020' },
  { titulo: 'Bachillerato', lugar: 'Colegio y Liceo Pedro Poveda', nota: '', fecha: '2014' }
];
export const APTITUDES = [
  { area: 'Gestión', items: ['Administración integral', 'Gestión de proyectos', 'Compras y proveedores', 'Organización y trazabilidad'] },
  { area: 'Finanzas', items: ['Control financiero', 'Control presupuestario', 'Facturación y cobranza', 'Análisis de riesgo'] },
  { area: 'Herramientas', items: ['Microsoft Excel avanzado', 'Gestión documental', 'Inteligencia artificial aplicada'] },
  { area: 'Programación', items: ['Python', 'C# y .NET', 'JavaScript', 'Three.js', 'Astro', 'Git y GitHub'] },
  { area: 'Idiomas', items: ['Español nativo', 'Inglés avanzado'] }
];
export const MAIL = 'santiagoabella.f@gmail.com';

const li = l => l.map(t => `<li>${t}</li>`).join('');
export const PLANTILLAS = {
  perfil: () => PERFIL.map(p => `<p>${p}</p>`).join(''),
  resumen: () => `<p>${RESUMEN}</p>`,
  trabajos: () => TRABAJOS.map(t => `<details class="trabajo" name="trabajo"><summary><span class="fecha">${t.fecha}</span><h3>${t.puesto}<span class="lugar">${t.lugar}</span></h3></summary><ul>${li(t.items)}</ul></details>`).join(''),
  estudios: () => `<ol class="estudios">${ESTUDIOS.map(e => `<li><p class="fecha">${e.fecha}</p><h3>${e.titulo}</h3><p class="lugar">${e.lugar}${e.nota ? `<span>${e.nota}</span>` : ''}</p></li>`).join('')}</ol>`,
  aptitudes: () => `<ul class="aptitudes">${APTITUDES.map(a => `<li><h3>${a.area}</h3><ul>${li(a.items)}</ul></li>`).join('')}</ul>`,
  contacto: () => `<p class="contacto-frase">Estoy abierto a nuevas oportunidades. Escribime y coordinamos una charla.</p>
    <a class="mail" href="mailto:${MAIL}">${MAIL}</a>
    <dl class="contacto-datos"><div><dt>LinkedIn</dt><dd><a href="https://www.linkedin.com/in/santiagoabella/" target="_blank" rel="noopener noreferrer">in/santiagoabella</a></dd></div><div><dt>Teléfono</dt><dd><a href="tel:+59894388662">+598 94 388 662</a></dd></div><div><dt>Ubicación</dt><dd>Montevideo, Uruguay</dd></div></dl>`,
  tarjetas: () => `<div class="proyectos">
    <article class="proyecto" id="chana" data-proyecto><div class="marco"><div class="demo demo-chana" data-demo><canvas aria-hidden="true" data-edificio></canvas></div></div>
      <div class="proyecto-pie"><div><h3><button type="button" aria-haspopup="dialog" data-abrir="ficha-chana">Showroom 3D de Chaná I</button></h3><p>Un recorrido 3D para vender un edificio antes de construirlo.</p></div><span class="mas" aria-hidden="true"></span></div></article>
    <article class="proyecto" id="sitio" data-proyecto><div class="marco"><div class="demo demo-sitio" data-demo><div class="mesa">
        <div class="monitor"><span><img src="${A}img/proyectos/sitio-escritorio.webp" width="1360" height="4023" alt="" loading="lazy"></span></div>
        <div class="telefono"><span><img src="${A}img/proyectos/sitio-telefono.webp" width="640" height="5225" alt="" loading="lazy"></span></div></div></div></div>
      <div class="proyecto-pie"><div><h3><button type="button" aria-haspopup="dialog" data-abrir="ficha-sitio">Sitio web de Estudio 21</button></h3><p>El sitio del estudio, rehecho para publicar de forma simple.</p></div><span class="mas" aria-hidden="true"></span></div></article></div>`
};
export const FICHAS = `
<dialog class="ficha-proyecto noche" id="ficha-chana" aria-labelledby="t-chana"><button class="cerrar" type="button" aria-label="Cerrar" data-cerrar></button>
  <div class="escenario" data-lugar><p class="cargando" data-cargando role="status"></p>
    <div class="control" data-showroom><div class="control-cabeza"><p class="control-titulo" id="t-piso">Elegí un piso</p><button class="llave" type="button" role="switch" aria-checked="true" data-noche><span aria-hidden="true"></span>De noche</button></div>
      <div class="segmentos" role="group" aria-labelledby="t-piso" data-pisos><button type="button" aria-pressed="true" data-piso="">Todos</button><button type="button" aria-pressed="false" data-piso="PB">PB</button><button type="button" aria-pressed="false" data-piso="N1">1</button><button type="button" aria-pressed="false" data-piso="N2">2</button><button type="button" aria-pressed="false" data-piso="N3">3</button></div>
      <div class="unidades" data-unidades hidden></div><div class="ficha" data-ficha aria-live="polite"></div></div>
    <p class="pista" data-pista>Arrastrá para girar. Tocá una unidad para ver su ficha.</p></div>
  <div class="detalle"><div><h2 id="t-chana" tabindex="-1">Showroom 3D de Chaná I</h2><p class="lugar">Estudio 21, 2026</p><div class="acciones"><a class="boton" href="https://claude.ai/artifact/CGgKzezBeTm1ifcuuZnQts" target="_blank" rel="noopener noreferrer">Abrir el showroom completo</a></div></div>
    <div><ul><li>Armé el modelo a partir de los planos del proyecto ejecutivo, con sus 35 unidades amuebladas.</li><li>Cada unidad tiene su ficha con superficies, tipología y orientación.</li><li>Sumé el entorno urbano real con datos abiertos de la Intendencia de Montevideo.</li></ul><p class="tecnica">Hecho con Three.js, WebGL y datos abiertos.</p></div></div></dialog>
<dialog class="ficha-proyecto" id="ficha-sitio" aria-labelledby="t-sitio"><button class="cerrar" type="button" aria-label="Cerrar" data-cerrar></button>
  <div class="recorrido"><div class="recorrido-fijo"><div class="detalle"><h2 id="t-sitio" tabindex="-1">Sitio web de Estudio 21</h2><p class="lugar">Estudio 21, 2026</p>
    <ul><li>Pasé el sitio de WordPress a páginas estáticas, más rápidas y fáciles de mantener.</li><li>Publiqué 10 obras, cada una con ficha, galería y mapa de situación.</li><li>Cada cambio pasa por 57 pruebas automáticas y se publica solo.</li></ul><p class="tecnica">Hecho con Astro, TypeScript y GitHub Actions.</p>
    <div class="acciones"><a class="boton" href="https://abellasantiago.github.io/Estudio-21/" target="_blank" rel="noopener noreferrer">Navegar el sitio</a></div></div>
    <div class="escenario" data-lugar><p class="pista">Desplazá para recorrer el sitio.</p></div></div></div></dialog>`;
export const CV = A + 'CV_Santiago_Abella.pdf';
export const MARCA = 'M17.96 17.7L16.66 17.77L15.46 17.92L14.11 18.22L13.39 18.44L12.21 18.94L11.41 19.39L10.76 19.84L9.91 20.62L9.55 21.02L9.22 21.48L8.95 21.9L8.70 22.38L8.45 22.98L8.18 23.93L8.05 24.68L7.99 25.75L8.03 26.65L8.13 27.35L8.23 27.8L8.45 28.5L8.73 29.1L9.10 29.7L9.45 30.15L9.81 30.53L10.36 31.01L11.01 31.46L11.71 31.85L12.91 32.38L13.79 32.68L14.73 32.96L16.26 33.31L19.34 33.87L20.84 34.22L21.86 34.57L22.39 34.82L22.79 35.07L23.17 35.4L23.47 35.77L23.72 36.3L23.84 36.8L23.90 37.38L23.87 38.17L23.74 38.75L23.54 39.25L23.39 39.5L23.12 39.85L22.64 40.28L21.96 40.68L21.11 40.98L20.11 41.18L18.98 41.28L17.84 41.26L16.76 41.14L16.39 41.06L15.68 40.85L15.01 40.55L14.36 40.13L13.75 39.55L13.38 39L13.03 38.23L12.85 37.58L12.73 36.52L7.41 36.52L7.43 37.27L7.58 38.38L7.88 39.48L8.12 40.1L8.38 40.63L8.95 41.55L9.53 42.25L10.11 42.81L10.71 43.28L11.54 43.81L12.39 44.24L13.26 44.58L14.09 44.83L15.11 45.06L16.16 45.21L17.23 45.29L18.43 45.33L19.91 45.28L21.18 45.16L22.36 44.96L23.51 44.66L24.48 44.31L25.34 43.91L26.14 43.43L26.86 42.88L27.47 42.3L27.97 41.7L28.44 40.95L28.87 40.05L29.17 39.05L29.29 38.35L29.36 37.27L29.32 36.15L29.19 35.23L29.04 34.55L28.75 33.7L28.34 32.92L27.79 32.15L27.18 31.52L26.51 31L25.76 30.55L25.04 30.19L24.36 29.92L23.51 29.65L21.76 29.22L17.79 28.48L16.51 28.18L15.68 27.94L15.06 27.68L14.56 27.41L14.16 27.09L13.98 26.9L13.78 26.6L13.60 26.23L13.50 25.88L13.43 25.35L13.43 24.82L13.50 24.27L13.58 24L13.73 23.63L13.97 23.23L14.29 22.88L14.66 22.56L15.11 22.29L15.43 22.14L15.84 21.99L16.41 21.84L17.54 21.69L18.79 21.69L19.86 21.84L20.43 21.99L20.91 22.17L21.23 22.32L21.68 22.59L22.11 22.94L22.31 23.15L22.52 23.4L22.81 23.88L22.99 24.3L23.09 24.63L23.17 25L23.23 25.65L28.53 25.65L28.47 24.7L28.35 23.95L28.09 23.07L27.82 22.43L27.54 21.9L26.97 21.07L26.61 20.66L26.20 20.25L25.68 19.82L24.84 19.24L24.34 18.96L23.29 18.49L22.54 18.24L21.89 18.07L20.66 17.84L19.29 17.72Z';
