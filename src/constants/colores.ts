// Paleta de la app: fondos "Gris piedra" con los botones azul y rojo de "Carbón y crema".
// Valores tomados de la sección 6.4 del documento de diseño.
export const colores = {
  fondo: "#e9e8e5",
  tarjeta: "#f7f6f3",
  texto: "#2a2a2a",
  textoSuave: "#7c7b77",
  borde: "#d9d7d2",
  acento: "#3f4a55",
  // Azul y rojo oscurecidos (mismo tono, menos claros) como indica la sección 6.4 del diseño:
  // los originales (#6d8fb5 y #c8694f) daban 3.4:1 y 3.8:1 con texto blanco, debajo del mínimo de 4.5:1.
  // Con estos valores, el texto blanco encima da 5.0:1 y como texto sobre las tarjetas, 4.6:1.
  azulNuestro: "#4e729a",
  rojoRival: "#b25238",
  gana: "#557a55",
  pierde: "#a64b3c",
} as const;
