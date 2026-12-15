/* Shared data for the hero and the project demos.
   Chaná I units come from the showroom (Chana-Showroom/site/units.json).
   Estudio 21 projects come from the website (Estudio-21/src/content/proyectos). */
window.SA_DATA = {
  // [code, floor, bedrooms (0 = monoambiente), own m², total m², position]
  chana: [
    ['U-001', 'PB', 1, 44.3, 86.11, 'Interno'], ['U-002', 'PB', 0, 33.05, 50.94, 'Frente'], ['U-003', 'PB', 0, 28.47, 45.08, 'Frente'],
    ['U-004', 'PB', 1, 35.21, 54.37, 'Frente'], ['U-005', 'PB', 0, 25.8, 52.23, 'Interno'], ['U-006', 'PB', 1, 35.21, 54.37, 'Frente'],
    ['U-007', 'PB', 1, 35.21, 54.37, 'Frente'], ['U-008', 'PB', 1, 41.61, 79.6, 'Interno'], ['U-009', 'PB', 1, 43.06, 66.01, 'Frente'],
    ['U-101', 'N1', 1, 43.11, 66.09, 'Interno'], ['U-102', 'N1', 1, 38.04, 60.64, 'Frente'], ['U-103', 'N1', 1, 35.7, 55.55, 'Frente'],
    ['U-104', 'N1', 2, 50.74, 77.22, 'Frente'], ['U-105', 'N1', 1, 37.61, 59.98, 'Frente'], ['U-106', 'N1', 0, 25.8, 42.07, 'Interno'],
    ['U-107', 'N1', 1, 37.61, 59.98, 'Frente'], ['U-108', 'N1', 1, 37.61, 59.98, 'Frente'], ['U-109', 'N1', 1, 41.61, 64.56, 'Interno'],
    ['U-110', 'N1', 1, 43.06, 68.25, 'Frente'],
    ['U-201', 'N2', 1, 43.11, 66.09, 'Interno'], ['U-202', 'N2', 1, 38.04, 60.64, 'Frente'], ['U-203', 'N2', 1, 35.7, 55.55, 'Frente'],
    ['U-204', 'N2', 2, 50.74, 77.22, 'Frente'], ['U-205', 'N2', 1, 37.61, 59.98, 'Frente'], ['U-206', 'N2', 0, 25.8, 42.07, 'Interno'],
    ['U-207', 'N2', 1, 37.61, 59.98, 'Frente'], ['U-208', 'N2', 1, 37.61, 59.98, 'Frente'], ['U-209', 'N2', 1, 41.61, 64.56, 'Interno'],
    ['U-210', 'N2', 1, 43.06, 68.25, 'Frente'],
    ['U-301', 'N3', 2, 50.78, 88.7, 'Frente'], ['U-302', 'N3', 1, 35.7, 55.55, 'Frente'], ['U-303', 'N3', 2, 50.74, 77.22, 'Frente'],
    ['U-304', 'N3', 1, 37.61, 59.98, 'Frente'], ['U-305', 'N3', 1, 39.8, 75.04, 'Interno'], ['U-306', 'N3', 2, 52.17, 99.36, 'Frente con parrillero']
  ],
  floors: { PB: 'Planta baja', N1: 'Nivel 1', N2: 'Nivel 2', N3: 'Nivel 3' },

  // Estudio 21 projects as they are published on the website. m² is left out where the studio has no official figure.
  estudio21: [
    { nombre: 'Chaná I', slug: 'chana-i', estado: 'proximamente', barrio: 'Cordón', direccion: 'Chaná 2033', anio: 2028, unidades: 35, metros: 2247, showroom: true },
    { nombre: 'Villa Platero', slug: 'villa-platero', estado: 'proximamente', barrio: 'Prado', direccion: 'Millán 4096', anio: 2028, unidades: 24, metros: 2298 },
    { nombre: 'Vila Rodona', slug: 'vila-rodona', estado: 'proximamente', barrio: 'Brazo Oriental', direccion: 'Mariano Soler 3326', anio: 2028, unidades: 10, metros: 801 },
    { nombre: 'Terrazas de Cajal', slug: 'terrazas-de-cajal', estado: 'en-proceso', barrio: 'La Blanqueada', direccion: 'Ramón y Cajal 2462', anio: 2027, unidades: 20, metros: 1557 },
    { nombre: 'Sushi WOK Perú', slug: 'sushi-wok', estado: 'terminado', barrio: 'Carrasco', direccion: 'Boston 6208', anio: 2026, tipoObra: 'Restaurant', metros: 253 },
    { nombre: 'Terrazas de Italia', slug: 'terrazas-de-italia', estado: 'terminado', barrio: 'La Blanqueada', direccion: 'Ignacio Núñez 2127', anio: 2025, unidades: 13, metros: 973 },
    { nombre: 'Patios del Regimiento', slug: 'patios-del-regimiento', estado: 'terminado', barrio: 'Brazo Oriental', direccion: 'Regimiento 9 1761', anio: 2025, unidades: 9, metros: 729 },
    { nombre: 'Cavas de Haedo', slug: 'cavas-de-haedo', estado: 'terminado', barrio: 'Pocitos', direccion: 'Diego Lamas 1388', anio: 2022, unidades: 6 },
    { nombre: 'Patios del Vitraux', slug: 'patios-del-vitraux', estado: 'terminado', barrio: 'Palermo', direccion: 'Canelones 1632', anio: 2021, unidades: 8, metros: 697 },
    { nombre: 'Patios Maldonado', slug: 'patios-maldonado', estado: 'terminado', barrio: 'Palermo', direccion: 'Maldonado 1788', anio: 2020, unidades: 12, metros: 1036 }
  ]
};
