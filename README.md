# Santiago Abella

Portfolio personal con estructura de currículum: perfil, experiencia, proyectos, educación, aptitudes y contacto.

[LinkedIn](https://www.linkedin.com/in/santiagoabella/) | [Email](mailto:santiagoabella.f@gmail.com) | [Descargar CV](assets/CV_Santiago_Abella.pdf)

## La idea: Taller

Claro, ordenado y práctico. Cada trabajo trae una herramienta que funciona: control presupuestario, órdenes hasta el cobro y riesgo de una cartera. El edificio se recorre en 3D por pisos y las aptitudes muestran dónde se usan.

## Las versiones

| Rama | Sitio |
| :--- | :--- |
| `main` | La sala, la que está publicada |
| `portfolio-oscuro` | Oscuro, con piezas de metal que recorren la página |
| `portfolio-punto` | Azul noche, con figuras de puntos |
| `portfolio-taller` | Claro y amarillo, con herramientas que funcionan |

## Ejecutar

Hace falta Node.js. No hay dependencias que instalar ni compilación.

```bash
npm run dev       # este sitio, en http://localhost:4321
npm run check     # revisa la sintaxis
```

## Para actualizar

| Qué | Dónde |
| :--- | :--- |
| Textos, experiencia, estudios, aptitudes | `js/contenido.js` |
| Proyectos, teléfono y enlaces | `js/comun.js` |
| Página y secciones | `js/taller.js` |
| Estilos | `css/taller.css` |
| Datos de ejemplo de las herramientas | `OBRAS` y el bloque «órdenes» en `js/taller.js` |
| Dónde se usa cada aptitud | `DONDE` y `USO` en `js/taller.js` |
| Edificio 3D | `js/edificio.js` y `js/modelo.js` |
| CV | `assets/CV_Santiago_Abella.pdf`, con el mismo nombre |

## Detalles

- Los números de las herramientas y de las tarjetas de la portada son inventados.
- Three.js, GSAP, Lenis y la tipografía Onest se cargan de internet.
- Está hecho para computadora: falta la versión para celular.
- Respeta «reducir movimiento».
