# Santiago Abella

Portfolio personal con estructura de currículum: perfil, experiencia, proyectos, educación, aptitudes y contacto.

[LinkedIn](https://www.linkedin.com/in/santiagoabella/) | [Email](mailto:santiagoabella.f@gmail.com) | [Descargar CV](assets/CV_Santiago_Abella.pdf)

## La idea

Una sala de hormigón que se camina con el scroll, de la mañana a la puesta de sol. El nombre y los títulos tienen volumen, los textos están pintados en las paredes y los proyectos esperan en un patio con un olivo y un espejo de agua. Al tocarlos se abre la demo.

| Proyecto | Al agrandarlo |
| :--- | :--- |
| **Showroom 3D de Chaná I** | El edificio se gira, se abre por nivel, se ve de noche y muestra la ficha de cada unidad. Un botón lleva al showroom completo, publicado como artifact. |
| **Sitio web de Estudio 21** | Un monitor y un teléfono recorren el sitio con el scroll. Un botón lleva al sitio publicado. |

## Las cuatro versiones

Están las cuatro en `main`, cada una en su carpeta, para compararlas hasta elegir una.

| Carpeta | Sitio |
| :--- | :--- |
| raíz | La sala (esta), la que ven las visitas |
| `oscuro/` | Oscuro, con piezas de metal que recorren la página |
| `punto/` | Azul noche, con figuras de puntos |
| `taller/` | Claro y amarillo, con herramientas que funcionan (con números inventados). Falta la versión para celular |

El botón «Versión», abajo a la derecha, pasa de una a otra. Se ve al trabajar en la computadora propia; en el sitio publicado, solo si el enlace termina en `?versiones`. Está en `js/versiones.js`.

Comparten `assets/` y los textos de `js/contenido.js`, menos Oscuro, que tiene los suyos en `oscuro/index.html`. `js/comun.js` (proyectos, teléfono y enlaces) es de Punto y Taller; `js/edificio.js`, `js/modelo.js`, `js/proyectos.js` y `js/showroom.js` también los usan otras versiones además de La sala.

Para quedarse con una: pasarla a la raíz y borrar las otras carpetas, `js/versiones.js` y su línea en `index.html`.

## Ejecutar

Hace falta Node.js. No hay dependencias que instalar ni compilación.

```bash
npm run dev       # las cuatro versiones, en http://localhost:4321
npm run check     # revisa la sintaxis
```

## Para actualizar La sala

| Qué | Dónde |
| :--- | :--- |
| Textos, experiencia, estudios, aptitudes, contacto | `js/contenido.js`; el cargo de la portada, los datos de contacto y los textos de Proyectos están repetidos en `js/mundo.js` (lo pintado en las paredes) y hay que cambiarlos en los dos |
| Muros: posición, tamaño y dónde se para la cámara | `MUROS` en `js/mundo.js` |
| Color del nombre y de los títulos | `ROJO` y `NEGRO` en `js/mundo.js` |
| Hormigón y madera | `texturaHormigon` y `MADERA` en `js/materia.js` |
| Definición de la imagen | `MARCHA`, `QUIETA` y `nitidez` en `js/post.js` |
| Cómo se pasa de una sección a otra: gestos, duración, frenada | `js/recorrido.js` |
| Luz y hora del día | `SOL0`, `SOL1` y el bloque «La hora» en `js/mundo.js` |
| Hormigón, letras, pintura y olivo | `js/materia.js` |
| Acabado de la imagen (resplandor, contraste, sombras) | `js/post.js` |
| Menú, plano, entrada y versión para celular | `css/sala.css` |
| Demos de proyectos | `js/proyectos.js`, `js/edificio.js`, `js/showroom.js` y `css/demos.css` |
| CV | `assets/CV_Santiago_Abella.pdf`, con el mismo nombre |

## Detalles

- Three.js se carga desde jsDelivr y la tipografía, Archivo, de Google Fonts y jsDelivr: hace falta internet.
- Si el equipo no llega a 60 cuadros por segundo, baja sola la resolución.
- En el celular los textos van en paneles sobre la sala. Respeta «reducir movimiento».
- La geometría de Chaná I sale de los planos del proyecto.
