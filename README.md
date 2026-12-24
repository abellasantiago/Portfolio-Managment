# Santiago Abella

Portfolio personal con estructura de currículum: perfil, experiencia, proyectos, educación, aptitudes y contacto.

[LinkedIn](https://www.linkedin.com/in/santiagoabella/) | [Email](mailto:santiagoabella.f@gmail.com) | [Descargar CV](assets/CV_Santiago_Abella.pdf)

## La idea: Punto

Oscuro e inmersivo. Miles de puntos forman el retrato y, con el scroll, se transforman en lo que cuenta cada sección: un edificio en obra, un microscopio, un gráfico de velas, un birrete, las cinco áreas y una arroba. El cursor los empuja.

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
| Página, estilos y animaciones | `index.html` |
| Figuras de puntos | `js/puntos.js` |
| CV | `assets/CV_Santiago_Abella.pdf`, con el mismo nombre |

## Detalles

- Three.js, GSAP, Lenis y la tipografía Geist se cargan de internet.
- Está hecho para computadora: falta la versión para celular.
- Respeta «reducir movimiento».
