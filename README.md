# Santiago Abella

Portfolio personal con estructura de currículum: perfil, experiencia, proyectos, educación, aptitudes y contacto.

[LinkedIn](https://www.linkedin.com/in/santiagoabella/) | [Email](mailto:santiagoabella.f@gmail.com) | [Descargar CV](assets/CV_Santiago_Abella.pdf)

## La idea

Una sala de hormigón que se camina con el scroll, de la mañana a la puesta de sol. El nombre y los títulos tienen volumen, los textos están pintados en las paredes y los proyectos esperan en un patio con un olivo y un espejo de agua. Al tocarlos se abre la demo.

| Proyecto | Al agrandarlo |
| :--- | :--- |
| **Showroom 3D de Chaná I** | El edificio se gira, se abre por nivel, se ve de noche y muestra la ficha de cada unidad. Un botón lleva al showroom completo, publicado como artifact. |
| **Sitio web de Estudio 21** | Un monitor y un teléfono recorren el sitio con el scroll. Un botón lleva al sitio publicado. |

## Las dos versiones

| Rama | Sitio |
| :--- | :--- |
| `main` | La sala (esta), la que está publicada |
| `portfolio-oscuro` | Oscuro, con piezas de metal que recorren la página |

## Ejecutar

Hace falta Node.js. No hay dependencias que instalar ni compilación.

```bash
npm run dev       # este sitio, en http://localhost:4321
npm run mostrar   # los dos sitios, en http://localhost:4330
npm run check     # revisa la sintaxis
```

`npm run mostrar` lee cada sitio de su rama. El de la rama en la que estás incluye los cambios sin guardar; el otro muestra lo último guardado con commit.

## Para actualizar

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
- `mockups/` guarda las cinco propuestas iniciales, solo para consulta.
- La geometría de Chaná I sale de los planos del proyecto.
