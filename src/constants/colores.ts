// Paleta "Pizarra del entrenador" (docs/superpowers/specs/2026-11-05-pizarra-del-entrenador-design.md, sección 3.2).
// Todos los colores de la app salen de aquí: las pantallas no deben escribir hexadecimales directamente.
//
// Algunos valores se ajustaron (mismo tono, un poco más oscuros) para cumplir el contraste mínimo de 4.5:1
// que pide la sección 7 del documento, medido sobre el fondo (#F3F0E8) y sobre las tarjetas (#FFFDF7):
// - textoSuave: #697772 → #626F6B (4.6:1 sobre el fondo)
// - exito:      #4F8061 → #487558 (4.7:1 sobre el fondo)
// - naranjaRival: #B95E3E → #A85538 (5.2:1 con texto blanco encima)
// - azulNuestro:  #4D7097 (5.2:1 con texto blanco encima)
// verdeEquipo y amarillo no alcanzan 4.5:1 como texto: solo se usan como fondo con texto oscuro encima
// (5.1:1 y 5.6:1) o como marcas decorativas acompañadas de texto.
export const colores = {
  // Superficies y texto
  fondo: "#F3F0E8",
  tarjeta: "#FFFDF7",
  texto: "#202725",
  textoSuave: "#626F6B",
  borde: "#DED8C9",
  blanco: "#FFFFFF",

  // Acción principal, navegación y encabezados fuertes
  acento: "#203B3A",
  sobreAcentoSuave: "#B9C7C4", // texto secundario sobre el acento (8:1)

  // Equipos en el marcador: azul para el propio y naranja para el rival
  azulNuestro: "#4D7097",
  azulSuave: "#E8EEF4", // fondo de casillas ocupadas en la alineación
  naranjaRival: "#A85538",

  // Estados
  verdeEquipo: "#6E9F87", // positivo, entrenamiento y roster (solo como fondo o marca)
  amarillo: "#C9933D", // pendiente o en espera (solo como fondo o marca)
  amarilloSuave: "#F6ECD8", // fondo de avisos de atención, con texto oscuro encima
  verdeSuave: "#E3EEE7", // fondo de estados positivos, con texto oscuro encima
  peligroSuave: "#F5E3DF", // fondo de estados de error, con texto oscuro encima
  exito: "#487558", // ganado y confirmado
  peligro: "#A64E42", // error, perdido o acción destructiva

  // Velo oscuro detrás de las hojas que suben desde abajo
  velo: "rgba(0, 0, 0, 0.35)",
} as const;
