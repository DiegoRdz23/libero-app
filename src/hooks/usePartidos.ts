// Hook con todos los partidos del entrenador, del más reciente al más viejo.
// Junta tres fuentes: Firestore, la copia en el teléfono (para verlos sin señal) y los partidos
// terminados que todavía no se suben, que aparecen marcados como pendientes.
import { useSesion } from "@/context/SesionContext";
import { compararPorFechaDesc, unirConPendientes } from "@/estadisticas/partidos";
import { FuenteColeccion, useColeccionLocal } from "@/hooks/useColeccionLocal";
import { Partido, PartidoGuardado } from "@/marcador/tipos";
import { almacenDe } from "@/services/almacenLocal";
import { escucharPartidos } from "@/services/partidos";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";

const FUENTE_PARTIDOS: FuenteColeccion<PartidoGuardado> = {
  nombre: "partidos",
  escuchar: escucharPartidos,
  comparar: compararPorFechaDesc,
};

export function usePartidos(): { partidos: PartidoGuardado[]; cargando: boolean; enLinea: boolean } {
  const { entrenador } = useSesion();
  const { datos, cargando, enLinea } = useColeccionLocal(FUENTE_PARTIDOS);
  const [pendientes, setPendientes] = useState<Partido[]>([]);
  const uid = entrenador?.uid;

  // Los pendientes cambian al guardar un partido o al sincronizar: se releen cada vez que se abre la pantalla
  useFocusEffect(
    useCallback(() => {
      if (!uid) return;
      let vigente = true;
      almacenDe(uid)
        .listarPendientes()
        .then((lista) => {
          if (vigente) setPendientes(lista);
        });
      return () => {
        vigente = false;
      };
    }, [uid]),
  );

  const partidos = useMemo(() => unirConPendientes(datos, pendientes), [datos, pendientes]);
  return { partidos, cargando, enLinea };
}
