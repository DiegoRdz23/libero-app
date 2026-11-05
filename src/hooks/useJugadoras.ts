// Hook con el roster del entrenador actual: sincronizado con Firestore y con copia en el teléfono
// para poder armar la alineación sin señal (ver useColeccionLocal).
import { FuenteColeccion, useColeccionLocal } from "@/hooks/useColeccionLocal";
import { compararPorNumero } from "@/roster/roster";
import { escucharJugadoras } from "@/services/jugadoras";
import { Jugadora } from "@/types/jugadora";

const FUENTE_ROSTER: FuenteColeccion<Jugadora> = {
  nombre: "roster",
  escuchar: escucharJugadoras,
  comparar: compararPorNumero,
};

export function useJugadoras(): { jugadoras: Jugadora[]; cargando: boolean } {
  const { datos, cargando } = useColeccionLocal(FUENTE_ROSTER);
  return { jugadoras: datos, cargando };
}
