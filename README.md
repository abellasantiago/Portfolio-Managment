# Santiago Abella

Portfolio personal con estructura de currículum: perfil, experiencia, proyectos, educación, aptitudes y contacto.

[LinkedIn](https://www.linkedin.com/in/santiagoabella/) | [Email](mailto:santiagoabella.f@gmail.com) | [Descargar CV](assets/CV_Santiago_Abella.pdf)

## La idea

Un portfolio minimalista, una pantalla por sección. Detrás de toda la página corre un haz de hilos 3D, siempre el mismo, que cambia de forma en cada sección: una cinta alrededor de la foto, un nudo, ondas, un renglón por área de aptitudes y un lazo infinito. Se abren cerca del cursor y quedan vibrando, y un click manda una onda. Las aptitudes flotan sobre los hilos y se mueven con ellos. Cada trabajo se despliega para ver sus tareas y cada proyecto crece desde una miniatura. El fondo es una pared de hormigón visto: abre de noche, en modo oscuro, y un botón la pasa a claro.

| Proyecto | Al agrandarlo |
| :--- | :--- |
| **Showroom 3D de Chaná I** | El edificio se gira y se abre por piso; en modo oscuro se ve de noche. Un botón lleva al showroom completo, publicado como artifact. |
| **Sitio web de Estudio 21** | El sitio se recorre en una Mac y en un celular, que se desplazan juntos. Un botón lleva al sitio publicado. |

## Las dos versiones

| Dirección | Sitio |
| :--- | :--- |
| raíz | Taller (esta), la principal y la que ven las visitas. La página es `index.html`; el código y los estilos, `taller/` |
| `sala/` | La sala, la secundaria: una sala de hormigón en 3D que se camina con el scroll. La página es `sala/index.html`; el código y los estilos, `js/` y `css/` |

`taller/index.html` solo redirige a la raíz, para los enlaces que ya se compartieron.

El botón de abajo a la derecha pasa de una a otra. Se ve al trabajar en la computadora propia; en el sitio publicado, solo si el enlace termina en `?versiones`. Está en `js/versiones.js`.

Comparten `assets/`, los textos de `js/contenido.js` y el edificio 3D (`js/edificio.js` y `js/modelo.js`). `js/comun.js` (proyectos, teléfono y enlaces) es solo de Taller.

## Ejecutar

Hace falta Node.js. No hay dependencias que instalar ni compilación.

```bash
npm run dev       # las dos versiones, en http://localhost:4321
npm run check     # revisa la sintaxis
```

## Para actualizar Taller

| Qué | Dónde |
| :--- | :--- |
| Textos, experiencia, estudios, aptitudes | `js/contenido.js`, compartido con La sala |
| Proyectos, teléfono y enlaces | `js/comun.js` |
| Colores | las variables de `:root` en `taller/taller.css`; las del modo oscuro, en `:root[data-tema=oscuro]` |
| Hormigón del fondo | `assets/img/hormigon.webp` (claro) y `hormigon-noche.webp` (oscuro), cuadrados que se repiten; su tono medio es `--blanco` en `taller/taller.css`, y `DIA` y `NOCHE` en `taller/hilos.js` |
| Hilos 3D: formas (`FORMAS`), en qué sección va cada una (`ORDEN`), colores, luz y foto de la portada | `taller/hilos.js` |
| Secciones, desplegables y ventanas de proyectos | `taller/taller.js` |
| Chaná I: cámara en miniatura y abierto | `MINI` y `GRANDE` en `taller/taller.js` |
| Chaná I: edificio, luces y reflejos | `taller/escena.js` |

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

- Three.js se carga desde jsDelivr y las tipografías, Mona Sans, Instrument Sans y Archivo, de Google Fonts y jsDelivr: hace falta internet.
- Si el equipo no llega a 60 cuadros por segundo, baja sola la resolución.
- En el celular, los textos de La sala van en paneles. Las dos versiones respetan «reducir movimiento».
- La geometría de Chaná I sale de los planos del proyecto.
