# Santiago Abella

Portfolio personal con estructura de currículum: perfil, experiencia, proyectos, educación, aptitudes y contacto.

[LinkedIn](https://www.linkedin.com/in/santiagoabella/) | [Email](mailto:santiagoabella.f@gmail.com) | [Descargar CV](assets/CV_Santiago_Abella.pdf)

## La idea

Tipografía grande, bloques de color y todo a pantalla completa. En la portada, el retrato está hecho con piezas 3D que el cursor desordena y vuelven a su lugar; en Educación arman una figura por estudio. Las aptitudes están ordenadas y un botón las mezcla. Los proyectos son tarjetas dentro de la página: quien quiere sigue de largo, y quien quiere las agranda y usa la demo.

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
| Retrato de la portada y figuras de Educación | `js/piezas.js`; el retrato sale de `assets/img/santiago-abella-recorte.webp` |
| Imagen fija del retrato | `assets/img/retrato.webp`, una captura de las piezas 3D a 1680 × 1400 |
| Versión de los archivos | al publicar cambios, subir el número de `?v=8` en `index.html` para que nadie vea una mezcla de versiones |
| Colores de las piezas | `PALETA` en `js/piezas.js` y las mismas variables en `style.css` |
| Desorden y orden de Aptitudes | `js/aptitudes.js` |
| Tarjetas y fichas de proyectos | `js/proyectos.js` |
| Edificio de la demo: cámara, luz, materiales | `js/edificio.js` |
| Panel de unidades | `js/showroom.js` |
| Fondo de las tarjetas | `--marco` en `style.css` y `DIA` en `js/edificio.js`, con el mismo valor |
| Enlaces al showroom y al sitio | botones «Abrir el showroom completo» y «Navegar el sitio» en `index.html` |
| Capturas del sitio del estudio | `assets/img/proyectos/sitio-escritorio.webp` y `sitio-telefono.webp` |
| Dirección pública (vista previa al compartir) | `canonical`, `og:url` y `og:image` en `index.html` |
| CV | `assets/CV_Santiago_Abella.pdf`, con el mismo nombre |

## Detalles

- Three.js y Matter.js se cargan desde jsDelivr; la tipografía es Mona Sans, de Google Fonts.
- `assets/maqueta/chana.bin` es el modelo del showroom simplificado a 307 mil triángulos, en glTF comprimido con meshopt y gzip (1,3 MB). Se descarga al acercarse a Proyectos.
- La portada muestra siempre una imagen del retrato; las piezas 3D la reemplazan solo si hay mouse y el equipo llega.
- Cada dibujo se mueve solo mientras se ve, y baja su resolución si el equipo no llega.
- Sin WebGL o sin JavaScript se lee el currículum completo, con imágenes fijas.
- Respeta «reducir movimiento».
- La geometría de Chaná I sale de los planos del proyecto.
