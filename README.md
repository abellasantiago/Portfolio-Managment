# Santiago Abella

Portfolio personal con estructura de currículum: perfil, experiencia, proyectos, educación, aptitudes y contacto.

[LinkedIn](https://www.linkedin.com/in/santiagoabella/) | [Email](mailto:santiagoabella.f@gmail.com) | [Descargar CV](assets/CV_Santiago_Abella.pdf)

## La idea

Oscuro y sobrio, con un solo hilo: 960 piezas de metal en 3D que acompañan toda la página. En la portada son una pared de láminas que el cursor abre; al bajar se desarman y forman un relieve de barras, dos anillos y, en Aptitudes, una figura por área (torre, gráfico, planilla, código y globo). En Contacto vuelven a ser la pared, abierta. La versión anterior, a color, está en la rama `portfolio-v1`. Los proyectos son tarjetas dentro de la página: quien quiere sigue de largo, y quien quiere las agranda y usa la demo.

| Proyecto | Al agrandarlo |
| :--- | :--- |
| **Showroom 3D de Chaná I** | El edificio se gira, se abre por nivel, se ve de noche y muestra la ficha de cada unidad. Un botón lleva al showroom completo, publicado como artifact. |
| **Sitio web de Estudio 21** | Un monitor y un teléfono recorren el sitio con el scroll. Un botón lleva al sitio publicado. |

## Ejecutar

Hace falta Node.js. No hay dependencias que instalar ni compilación.

```bash
npm run dev     # http://localhost:4321
npm run check   # revisa la sintaxis
```

## Para actualizar

| Qué | Dónde |
| :--- | :--- |
| Textos, experiencia, estudios, aptitudes, contacto | `index.html` |
| Colores y diseño | variables al inicio de `style.css` |
| Piezas de metal: formas, luz y movimiento | `js/lamas.js`; las figuras de Aptitudes están en `FIGURAS` |
| Qué forma toma cada sección | `FORMAS` en `js/main.js` |
| Retrato de la portada | `assets/img/santiago-abella-recorte.webp`; el gris se aplica en `.retrato` de `style.css` |
| Versión de los archivos | al publicar cambios, subir el número de `?v=9` en `index.html` para que nadie vea una mezcla de versiones |
| Tarjetas y fichas de proyectos | `js/proyectos.js` |
| Edificio de la demo: cámara, luz, materiales | `js/edificio.js` |
| Panel de unidades | `js/showroom.js` |
| Fondo de las tarjetas | `--marco` en `style.css` y `NOCHE` en `js/edificio.js`, con el mismo valor |
| Enlaces al showroom y al sitio | botones «Abrir el showroom completo» y «Navegar el sitio» en `index.html` |
| Capturas del sitio del estudio | `assets/img/proyectos/sitio-escritorio.webp` y `sitio-telefono.webp` |
| Dirección pública (vista previa al compartir) | `canonical`, `og:url` y `og:image` en `index.html` |
| Marca SA | `assets/favicon.svg`, `assets/icono-180.png` (celular) y el mismo dibujo en la barra de `index.html` |
| CV | `assets/CV_Santiago_Abella.pdf`, con el mismo nombre |

## Detalles

- Three.js se carga desde jsDelivr; la tipografía es Mona Sans, de Google Fonts.
- `assets/maqueta/chana.bin` es el modelo del showroom simplificado a 307 mil triángulos, en glTF comprimido con meshopt y gzip (1,3 MB). Se descarga al acercarse a Proyectos.
- Las lamas se mueven solo mientras se ven, bajan su resolución si el equipo no llega y, si aun así no alcanza, quedan quietas.
- Sin WebGL o sin JavaScript se lee el currículum completo, con imágenes fijas.
- Respeta «reducir movimiento».
- La geometría de Chaná I sale de los planos del proyecto.
