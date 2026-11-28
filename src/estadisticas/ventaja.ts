// Datos de la gráfica de ventaja: cómo cambió la diferencia de puntos en cada set.
// Función pura, probada en ventaja.test.ts.
import { eventosAplicados } from "../marcador/logica.ts";
import type { Partido } from "../marcador/tipos";

// Regresa un arreglo por set con la ventaja (nuestros − rival) después de cada punto, empezando en 0.
// Ejemplo: N, R, R → [0, 1, 0, -1]. Solo cuenta los eventos que sí se aplicaron.
// Los partidos capturados de hoja no tienen el orden real de los puntos, así que regresan [].
export function ventajaPorSet(partido: Partido): number[][] {
  if (partido.capturadoDeHoja) return [];

  const sets: number[][] = [];
  for (const evento of eventosAplicados(partido.reglas, partido.eventos)) {
    if (evento.tipo === "inicioSet") {
      sets.push([0]);
    } else if (evento.tipo === "punto" && sets.length > 0) {
      const actual = sets[sets.length - 1];
      const anterior = actual[actual.length - 1];
      actual.push(anterior + (evento.lado === "nuestro" ? 1 : -1));
    }
  }
  return sets;
}
