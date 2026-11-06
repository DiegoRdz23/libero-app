// Medidas compartidas de la interfaz (sección 3.3 y 3.4 de la dirección visual "Pizarra del entrenador").
// Centralizarlas evita que cada pantalla use radios, márgenes y tamaños distintos sin intención.

// Espaciado con base de 8 puntos
export const espacio = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16, // margen lateral de pantalla
  xl: 24, // separación entre secciones
} as const;

export const radio = {
  boton: 14,
  tarjeta: 18,
  chip: 20,
} as const;

// Altura mínima recomendada para que un control se pueda tocar con el dedo
export const ALTURA_TACTIL = 44;

// Jerarquía tipográfica con la fuente del sistema
export const texto = {
  tituloPantalla: { fontSize: 28, fontWeight: "800" },
  tituloBloque: { fontSize: 19, fontWeight: "700" },
  principal: { fontSize: 16, fontWeight: "600" },
  secundario: { fontSize: 13, fontWeight: "500" },
  metrica: { fontSize: 32, fontWeight: "800" },
  etiquetaEstado: { fontSize: 11, fontWeight: "800", letterSpacing: 0.8, textTransform: "uppercase" },
} as const;
