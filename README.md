# Santiago Abella

Portfolio personal con estructura de currículum: perfil, experiencia, proyectos, educación, aptitudes y contacto.

[LinkedIn](https://www.linkedin.com/in/santiagoabella/) | [Email](mailto:santiagoabella.f@gmail.com) | [Descargar CV](assets/CV_Santiago_Abella.pdf)

## La idea

El currículum es papel blanco. Detrás hay un lienzo 3D que se ve por dos ventanas: la portada, con Chaná I y su barrio al anochecer, y el proyecto Chaná I, con el edificio real. Los titulares se ensanchan al entrar y cada sección tiene un dibujo propio. Las demos están solo en Proyectos.

| Proyecto | Demo |
| :--- | :--- |
| **Showroom 3D de Chaná I** | El edificio real se arma piso por piso. Se gira, se abre por nivel, se ve de noche y muestra la ficha de cada unidad. Un botón lleva al showroom completo, publicado como artifact. |
| **Sitio web de Estudio 21** | Un monitor y un teléfono en 3D recorren el sitio con el scroll. Un botón lleva al sitio publicado. |

## Ejecutar

Hace falta Node.js. No hay dependencias que instalar ni compilación.

```bash
npm run dev     # http://localhost:4321
npm run check   # revisa la sintaxis
```

## Para actualizar

| Qué | Dónde |
| :--- | :--- |
| Textos, experiencia, estudios, contacto | `index.html` |
| Colores y diseño | variables al inicio de `style.css` |
| Cielo de la portada | `.cielo` y `--noche` en `style.css`, `NOCHE` y `DIA` en `js/escena.js` y `theme-color` en `index.html` |
| Luz del cursor | `calentar()` (radio y cuánto tarda en apagarse) y `CALIDA` en `js/escena.js` |
| Fondo de la demo de Chaná I | `--maqueta` en `style.css` y `DIA` en `js/edificio.js` |
| Cámara y luz de la portada | `VISTA_A` y `VISTA_B` en `js/escena.js` |
| Edificio de la demo: cámara, luz, materiales | `js/edificio.js` |
| Dibujos de Experiencia y Aptitudes | `js/visuales.js` |
| Fotos de obras | `assets/img/obras/` |
| Enlaces al showroom y al sitio | botones «Abrir el showroom completo» y «Navegar el sitio» en `index.html` |
| Panel de unidades | `js/showroom.js` |
| Capturas del sitio del estudio | `assets/img/proyectos/sitio-escritorio.webp` y `sitio-telefono.webp` |
| Dirección pública (vista previa al compartir) | `canonical`, `og:url` y `og:image` en `index.html` |
| CV | `assets/CV_Santiago_Abella.pdf`, con el mismo nombre |

## Detalles

- Three.js y Lenis se cargan desde jsDelivr; la tipografía es Mona Sans, de Google Fonts.
- `assets/maqueta/chana.bin` es el modelo del showroom simplificado a 307 mil triángulos, en glTF comprimido con meshopt y gzip (1,3 MB). Se descarga al acercarse a Proyectos.
- La escena dibuja solo cuando algo cambia y se detiene cuando el papel la tapa.
- En la portada el cursor es una luz: enciende las ventanas al pasar, un clic abre un anillo de luces y Chaná I lleva a su proyecto. Sin cursor, la luz recorre el barrio sola. Al bajar amanece y la ciudad se funde con la página.
- Sin WebGL o sin JavaScript se ve el currículum completo, con una imagen de la maqueta.
- Respeta «reducir movimiento».
- La geometría de Chaná I sale de los planos del proyecto. El barrio usa datos abiertos de la Intendencia de Montevideo, simplificados; los edificios que tapaban la vista están rebajados.
