/* El contenido real del portfolio, una sola vez, para Taller y La sala. */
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
  tarjetas: () => `
    <div data-proyecto><div class="marco"><div class="demo demo-chana" data-demo><canvas aria-hidden="true" data-edificio></canvas></div></div><button type="button" data-abrir="ficha-chana">Showroom 3D de Chaná I</button></div>
    <div data-proyecto><div class="marco"><div class="demo demo-sitio" data-demo><div class="mesa">
        <div class="monitor"><span><img src="${A}img/proyectos/sitio-escritorio.webp" width="1360" height="4023" alt="" loading="lazy"></span></div>
        <div class="telefono"><span><img src="${A}img/proyectos/sitio-telefono.webp" width="640" height="5225" alt="" loading="lazy"></span></div></div></div></div><button type="button" data-abrir="ficha-sitio">Sitio web de Estudio 21</button></div>`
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
