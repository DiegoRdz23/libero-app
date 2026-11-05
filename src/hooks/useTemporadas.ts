// Hook con las temporadas del entrenador (la más reciente primero), con copia en el teléfono.
import { FuenteColeccion, useColeccionLocal } from "@/hooks/useColeccionLocal";
import { Temporada, escucharTemporadas } from "@/services/temporadas";

const FUENTE_TEMPORADAS: FuenteColeccion<Temporada> = {
  nombre: "temporadas",
  escuchar: escucharTemporadas,
  // "Temporada 2027" antes que "Temporada 2026"
  comparar: (a, b) => b.nombre.localeCompare(a.nombre, "es"),
};

export function useTemporadas(): { temporadas: Temporada[]; cargando: boolean } {
  const { datos, cargando } = useColeccionLocal(FUENTE_TEMPORADAS);
  return { temporadas: datos, cargando };
}
