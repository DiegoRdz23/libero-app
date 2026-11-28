// Captura de un partido ya jugado a partir de su hoja de anotación: solo con el marcador de cada set.
// Los sets se convierten en eventos normales para reutilizar estadísticas, guardado y sincronización.
// Funciones puras, probadas en captura.test.ts.
import { esSetDecisivo } from "./logica.ts";
import type { Alineacion, Evento, Lado, ReglasPartido } from "./tipos";

export type MarcadorSet = { nuestro: number; rival: number };

// Revisa un set según las reglas. Regresa el motivo por el que no es válido, o null si lo es.
function motivoSetInvalido(reglas: ReglasPartido, numeroSet: number, set: MarcadorSet): string | null {
  const objetivo = esSetDecisivo(reglas, numeroSet) ? reglas.puntosSetDecisivo : reglas.puntosPorSet;
  const alto = Math.max(set.nuestro, set.rival);
  const bajo = Math.min(set.nuestro, set.rival);
  const diferencia = alto - bajo;

  if (diferencia === 0) return "un set no puede terminar empatado.";
  if (alto < objetivo) return `se juega a ${objetivo} puntos.`;
  // Si el ganador llegó justo al objetivo, necesita la diferencia mínima
  if (alto === objetivo && diferencia < reglas.diferenciaMinima) {
    return `se gana con ${reglas.diferenciaMinima} puntos de diferencia.`;
  }
  // Si se pasó del objetivo, el set terminó en cuanto alguien sacó la diferencia mínima
  if (alto > objetivo && diferencia !== reglas.diferenciaMinima) {
    return `después de ${objetivo} puntos se gana por exactamente ${reglas.diferenciaMinima} de diferencia.`;
  }
  return null;
}

// Revisa que cada set sea válido y que el partido termine justo en el último set.
// Regresa el mensaje para el usuario, o null si todo está bien.
export function validarSets(reglas: ReglasPartido, sets: MarcadorSet[]): string | null {
  if (sets.length === 0) return "Agrega al menos un set.";

  const ganados: Record<Lado, number> = { nuestro: 0, rival: 0 };
  for (let i = 0; i < sets.length; i++) {
    const set = sets[i];
    const numeroSet = i + 1;
    const esEntero = (n: number) => Number.isInteger(n) && n >= 0;
    if (!esEntero(set.nuestro) || !esEntero(set.rival)) return `El set ${numeroSet} tiene un marcador inválido.`;

    const motivo = motivoSetInvalido(reglas, numeroSet, set);
    if (motivo) return `El set ${numeroSet} no es válido (${set.nuestro}-${set.rival}): ${motivo}`;

    // Si alguien ya había ganado el partido, este set sobra
    if (ganados.nuestro === reglas.setsParaGanar || ganados.rival === reglas.setsParaGanar) {
      return `El partido ya estaba decidido en el set ${i}.`;
    }
    ganados[set.nuestro > set.rival ? "nuestro" : "rival"] += 1;
  }

  if (ganados.nuestro < reglas.setsParaGanar && ganados.rival < reglas.setsParaGanar) {
    return `Faltan sets: nadie llegó a ${reglas.setsParaGanar} sets ganados.`;
  }
  return null;
}

// Evento de punto para un lado. La hoja no dice quién anotó: los nuestros quedan "sin asignar"
// y los del rival como mérito suyo.
function punto(lado: Lado): Evento {
  return { tipo: "punto", lado, origen: lado === "nuestro" ? "sinAsignar" : "meritoRival" };
}

// Genera los eventos de un partido a partir de sets ya validados con validarSets.
// En cada set los puntos se intercalan empezando por el perdedor y al final van los que le faltan
// al ganador: así el último punto siempre es del ganador y el set no se cierra antes de tiempo.
// El orden es inventado; por eso el partido se marca como capturado de hoja y no muestra gráfica.
export function eventosDesdeMarcador(alineacion: Alineacion, sets: MarcadorSet[]): Evento[] {
  const eventos: Evento[] = [];
  sets.forEach((set, i) => {
    // Saque alternado: nuestro en los sets impares y del rival en los pares
    eventos.push({ tipo: "inicioSet", alineacion: [...alineacion] as Alineacion, saque: i % 2 === 0 ? "nuestro" : "rival" });

    const ganador: Lado = set.nuestro > set.rival ? "nuestro" : "rival";
    const perdedor: Lado = ganador === "nuestro" ? "rival" : "nuestro";
    const puntosPerdedor = set[perdedor];
    for (let n = 0; n < puntosPerdedor; n++) {
      eventos.push(punto(perdedor), punto(ganador));
    }
    for (let n = puntosPerdedor; n < set[ganador]; n++) {
      eventos.push(punto(ganador));
    }
  });
  return eventos;
}
