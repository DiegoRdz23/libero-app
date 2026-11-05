// Textos para mostrar las estadísticas en pantalla. Funciones puras, probadas en formato.test.ts.
import type { TipoError, TipoPunto } from "../marcador/tipos";

export const ETIQUETAS_PUNTO: Record<TipoPunto, string> = {
  ataque: "Ataque",
  saque: "Saque",
  bloqueo: "Bloqueo",
};

export const ETIQUETAS_ERROR: Record<TipoError, string> = {
  saque: "Saque",
  recepcion: "Recepción",
  ataque: "Ataque",
  otra: "Otra falta",
};

// "Ataque 3 · Bloqueo 1". Omite los tipos en cero; si todos están en cero (modo escuela) regresa "".
export function desglose<T extends string>(conteo: Record<T, number>, etiquetas: Record<T, string>): string {
  return (Object.keys(etiquetas) as T[])
    .filter((tipo) => conteo[tipo] > 0)
    .map((tipo) => `${etiquetas[tipo]} ${conteo[tipo]}`)
    .join(" · ");
}

// "#7 Ana", o solo el nombre si no se conoce el número
export function etiquetaJugadora(jugadora: { nombre: string; numero: number | null }): string {
  return jugadora.numero === null ? jugadora.nombre : `#${jugadora.numero} ${jugadora.nombre}`;
}
