<div align="center">

# Santiago Abella
### Administración · Control Financiero · Gestión de Proyectos

**Visión empresarial. Mentalidad tecnológica.**

Portfolio profesional que reúne mi trayectoria, formación y competencias, con una identidad visual moderna y una experiencia interactiva.

[LinkedIn](https://www.linkedin.com/in/santiagoabella/) · [Email](mailto:santiagoabella.f@gmail.com) · [Descargar CV](assets/CV_Santiago_Abella.pdf)

Montevideo, Uruguay

</div>

---

## Sobre el proyecto

Este portfolio es mi espacio de presentación profesional: un recorrido por mi experiencia, mi forma de trabajar y las áreas en las que puedo aportar valor a una organización.

Soy **Licenciado en Dirección de Empresas**, con experiencia en administración, control financiero, facturación y coordinación de proyectos. Mi formación complementaria en programación aporta una perspectiva tecnológica para analizar procesos e identificar oportunidades de automatización y mejora.

El sitio refleja esa combinación: organización, atención al detalle y apertura a nuevas herramientas.

## Contenido

| Sección | Qué encontrarás |
| :--- | :--- |
| **Sobre mí** | Perfil profesional, intereses y forma de trabajar. |
| **Proyectos** | Cuatro casos con una demo interactiva cada uno: showroom 3D de Chaná I, sitio de Estudio 21, control presupuestario de obras y facturación a mutualistas. |
| **Experiencia** | Trayectoria en administración de obras, facturación y gestión independiente de inversiones. |
| **Formación** | Estudios universitarios y formación técnica complementaria. |
| **Mi enfoque** | Áreas de aporte: organización, análisis y tecnología aplicada. |
| **Competencias y herramientas** | Capacidades de gestión, herramientas digitales, conocimientos técnicos e idiomas. |
| **Contacto** | Acceso a LinkedIn, correo electrónico, teléfono y currículum. |

## Diseño y experiencia

Una estética editorial y premium en **modo oscuro**: verde pino profundo, tinta marfil, salvia y una luz cálida tomada de las ventanas encendidas de un edificio de noche. Títulos en **Manrope** combinados con itálicas de **Instrument Serif**, texto en **DM Sans** y detalles en **DM Mono**. El **modo claro** sigue disponible y la elección se recuerda.

Pensado también desde la mirada de un recruiter: datos clave a primera vista, CV y contacto siempre a mano y lectura rápida.

- **Navegación flotante:** menú tipo cápsula con indicador animado de sección, botones de CV y contacto, y barra de progreso. Se oculta al bajar y reaparece al subir.
- **Portada 3D (Three.js):** relieve de datos: los números como un terreno de líneas, con picos que respiran. El cursor levanta un pico donde apunta y el relieve se aplana al bajar.
- **Proyectos:** cada caso con su demo: fachada interactiva de Chaná I con filtros por tipología, ficha de proyecto que se arma desde sus datos, planilla de obra que se recorre mes a mes con alertas de desvío, y flujo de facturación con y sin control previo.
- **Cursor contextual:** un anillo que sigue al puntero, crece sobre enlaces y nombra la acción ("Abrir", "Ver", "Arrastrar"); un halo de luz suave acompaña al cursor en modo oscuro.
- **Perfil:** retrato con marco de arco que se revela al hacer scroll, sello circular giratorio y texto que se ilumina al leerlo.
- **Experiencia:** línea de tiempo fija que sigue la lectura, tarjetas con resumen visible y responsabilidades desplegables.
- **Enfoque:** panel verde con ilustraciones animadas, profundidad al pasar el cursor y brillo que sigue el mouse.
- **Formación y competencias:** filas con hover suave, tarjetas con brillo que sigue el cursor e indicadores de idioma.
- **Contacto:** botón circular magnético, copiar email en un clic y accesos directos a LinkedIn, teléfono y CV.
- **Detalles:** scroll suave, títulos que aparecen línea por línea, textura de papel sutil, cinta de palabras que responde a la velocidad del scroll y botón "volver arriba" con progreso.
- **Accesible y liviano:** respeta "reducir movimiento", opción para pausar animaciones, navegación por teclado y animaciones que solo corren cuando están en pantalla.

## Tecnologías

| Tecnología | Aplicación |
| :--- | :--- |
| **HTML5** | Estructura semántica, contenido y metadatos. |
| **CSS3** | Sistema visual con temas claro/oscuro, layout responsive y animaciones. |
| **JavaScript** | Interacciones, tema y preferencias de movimiento. |
| **Three.js** | Portada 3D (vía CDN jsDelivr, con importmap). |
| **Canvas 2D** | Demo del flujo de facturación. |
| **GSAP + ScrollTrigger + SplitText** | Animaciones ligadas al scroll (vía CDN jsDelivr). |
| **Lenis** | Scroll suave (vía CDN jsDelivr). |
| **Node.js** | Servidor de desarrollo local. |
| **Google Fonts** | Manrope, Instrument Serif, DM Sans y DM Mono. |

No requiere instalación de paquetes ni proceso de compilación. Si las librerías externas no cargan, el contenido se muestra completo sin animaciones.

## Estructura del repositorio

```text
.
├── index.html                  # Contenido y estructura del sitio
├── style.css                   # Identidad visual y diseño responsive
├── script.js                   # Animaciones, tema, cursor e interacciones
├── hero3d.js                   # Portada 3D (Three.js): relieve de datos
├── projects.js                 # Demos interactivas de la sección Proyectos
├── data.js                     # Datos de Chaná I y de los proyectos de Estudio 21
├── server.mjs                  # Servidor de desarrollo local
├── package.json                # Comandos del proyecto
├── README.md
└── assets/
    ├── CV_Santiago_Abella.pdf   # Currículum descargable
    ├── favicon.svg             # Identidad del sitio en el navegador
    └── img/
        ├── santiago-abella.jpg # Fotografía de perfil
        └── proyectos/
            └── chana-noche.jpg # Captura del showroom de Chaná I
```

## Ejecución local

Con **Node.js** instalado, abrí una terminal en la carpeta del proyecto y ejecutá:

```bash
npm run dev
```

Luego ingresá a [localhost:4321](http://localhost:4321).

Para comprobar la sintaxis de los archivos JavaScript:

```bash
npm run check
```

## Mantenimiento

El contenido y el diseño están organizados para facilitar futuras actualizaciones:

| Para actualizar… | Archivo |
| :--- | :--- |
| Perfil, experiencia, formación y contacto | `index.html` |
| Colores (variables en `:root`), tipografías y distribución | `style.css` |
| Animaciones, tema y cursor | `script.js` |
| Portada 3D | `hero3d.js` |
| Casos de la sección Proyectos | `index.html` (textos) y `projects.js` (demos) |
| Unidades de Chaná I y proyectos de Estudio 21 | `data.js` |
| Currículum descargable | `assets/CV_Santiago_Abella.pdf` |

Al reemplazar el PDF, conservar su nombre permite mantener los enlaces de descarga existentes.

## Contacto

Estoy interesado en conectar con equipos y organizaciones donde pueda aportar capacidad de gestión, criterio analítico y una mirada tecnológica.

- **LinkedIn:** [linkedin.com/in/santiagoabella](https://www.linkedin.com/in/santiagoabella/)
- **Email:** [santiagoabella.f@gmail.com](mailto:santiagoabella.f@gmail.com)
- **Ubicación:** Montevideo, Uruguay

---

<div align="center">

**Santiago Abella**  
Administración con criterio. Tecnología con propósito.

</div>
