// Hook con los entrenamientos del entrenador, ordenados por fecha, con copia en el teléfono.
import { Entrenamiento } from "@/entrenamientos/tipos";
import { FuenteColeccion, useColeccionLocal } from "@/hooks/useColeccionLocal";
import { escucharEntrenamientos } from "@/services/entrenamientos";

const FUENTE_ENTRENAMIENTOS: FuenteColeccion<Entrenamiento> = {
  nombre: "entrenamientos",
  escuchar: escucharEntrenamientos,
  comparar: (a, b) => Date.parse(a.fecha) - Date.parse(b.fecha),
};

export function useEntrenamientos(): { entrenamientos: Entrenamiento[]; cargando: boolean } {
  const { datos, cargando } = useColeccionLocal(FUENTE_ENTRENAMIENTOS);
  return { entrenamientos: datos, cargando };
}
