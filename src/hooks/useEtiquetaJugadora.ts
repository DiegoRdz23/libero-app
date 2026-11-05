// Etiqueta legible de una jugadora en las estadísticas ("#7 Ana").
// Usa los datos guardados con el partido; si el partido es de antes de que existiera esa copia,
// los busca en el roster actual.
import { EstadisticaJugadora } from "@/estadisticas/calculos";
import { etiquetaJugadora } from "@/estadisticas/formato";
import { useJugadoras } from "@/hooks/useJugadoras";

export function useEtiquetaJugadora(): (jugadora: Pick<EstadisticaJugadora, "jugadoraId" | "nombre" | "numero">) => string {
  const { jugadoras } = useJugadoras();
  const porId = new Map(jugadoras.map((j) => [j.id, j]));

  return (jugadora) => {
    if (jugadora.numero !== null) return etiquetaJugadora(jugadora);
    const delRoster = porId.get(jugadora.jugadoraId);
    return delRoster ? etiquetaJugadora(delRoster) : jugadora.nombre;
  };
}
