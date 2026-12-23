# Santiago Abella

Portfolio personal con estructura de currículum: perfil, experiencia, proyectos, educación, aptitudes y contacto.

[LinkedIn](https://www.linkedin.com/in/santiagoabella/) | [Email](mailto:santiagoabella.f@gmail.com) | [Descargar CV](assets/CV_Santiago_Abella.pdf)

## La idea

Poner orden. En la portada, miles de piezas 3D sueltas forman el retrato; el cursor las desordena y vuelven a su lugar. En Educación arman una figura por estudio, y en Aptitudes las fichas caen mezcladas y se acomodan solas. Los proyectos son tarjetas dentro de la página: quien quiere sigue de largo, y quien quiere las agranda y usa la demo.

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
| Colores de las piezas | `PALETA` en `js/piezas.js` y las mismas variables en `style.css` |
| Caída y orden de Aptitudes | `js/aptitudes.js` |
| Tarjetas y fichas de proyectos | `js/proyectos.js` |
| Edificio de la demo: cámara, luz, materiales | `js/edificio.js` |
| Panel de unidades | `js/showroom.js` |
| Fondo de las tarjetas | `--marco` en `style.css` y `DIA` en `js/edificio.js`, con el mismo valor |
| Enlaces al showroom y al sitio | botones «Abrir el showroom completo» y «Navegar el sitio» en `index.html` |
| Capturas del sitio del estudio | `assets/img/proyectos/sitio-escritorio.webp` y `sitio-telefono.webp` |
| Dirección pública (vista previa al compartir) | `canonical`, `og:url` y `og:image` en `index.html` |
| CV | `assets/CV_Santiago_Abella.pdf`, con el mismo nombre |

## Detalles

- Three.js, Lenis y Matter.js se cargan desde jsDelivr; la tipografía es Mona Sans, de Google Fonts.
- `assets/maqueta/chana.bin` es el modelo del showroom simplificado a 307 mil triángulos, en glTF comprimido con meshopt y gzip (1,3 MB). Se descarga al acercarse a Proyectos.
- Cada dibujo se mueve solo mientras se ve, y baja su resolución si el equipo no llega.
- Sin WebGL o sin JavaScript se lee el currículum completo, con imágenes fijas.
- Respeta «reducir movimiento».
- La geometría de Chaná I sale de los planos del proyecto.
