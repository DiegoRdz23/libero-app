// Lista de partidos que ve el entrenador: los que ya están en Firestore más los que siguen
// pendientes en el teléfono por falta de señal. Funciones puras, probadas en partidos.test.ts.
import { resumirPartido } from "../marcador/logica.ts";
import type { Partido, PartidoGuardado } from "../marcador/tipos";

// Del partido más reciente al más viejo
export function compararPorFechaDesc(a: Partido, b: Partido): number {
  return Date.parse(b.fecha) - Date.parse(a.fecha);
}

// Agrega los partidos pendientes que todavía no aparecen entre los subidos
export function unirConPendientes(subidos: PartidoGuardado[], pendientes: Partido[]): PartidoGuardado[] {
  const ids = new Set(subidos.map((p) => p.id));
  const faltantes: PartidoGuardado[] = pendientes
    .filter((p) => !ids.has(p.id))
    .map((p) => ({ ...p, resumen: resumirPartido(p), pendiente: true }));
  return [...subidos, ...faltantes].sort(compararPorFechaDesc);
}

export function filtrarPorTemporada<T extends Partido>(partidos: T[], temporadaId: string): T[] {
  return partidos.filter((p) => p.temporadaId === temporadaId);
}
