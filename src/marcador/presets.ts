// Reglas listas para usar al crear un partido (tabla 5.2.1 del documento de diseño).
import type { ReglasPartido } from "./tipos";

export type IdPreset = "oficial" | "prueba2026" | "escolar";

export const PRESETS: Record<IdPreset, { nombre: string; reglas: ReglasPartido }> = {
  oficial: {
    nombre: "Oficial FIVB",
    reglas: {
      setsParaGanar: 3,
      puntosPorSet: 25,
      puntosSetDecisivo: 15,
      diferenciaMinima: 2,
      cambioLadoDecisivo: 8,
      tiemposPorSet: 2,
      sustitucionesPorSet: 6,
    },
  },
  prueba2026: {
    nombre: "FIVB 2026 en prueba",
    reglas: {
      setsParaGanar: 3,
      puntosPorSet: 25,
      puntosSetDecisivo: 15,
      diferenciaMinima: 2,
      cambioLadoDecisivo: 8,
      tiemposPorSet: 2,
      sustitucionesPorSet: 8,
    },
  },
  escolar: {
    nombre: "Escolar",
    reglas: {
      setsParaGanar: 2,
      puntosPorSet: 25,
      puntosSetDecisivo: 15,
      diferenciaMinima: 2,
      cambioLadoDecisivo: 8,
      tiemposPorSet: 2,
      sustitucionesPorSet: 6,
    },
  },
};
