// Hook que mantiene el roster del entrenador actual sincronizado con Firestore.
import { useSesion } from "@/context/SesionContext";
import { escucharJugadoras } from "@/services/jugadoras";
import { Jugadora } from "@/types/jugadora";
import { useEffect, useState } from "react";

export function useJugadoras(): { jugadoras: Jugadora[]; cargando: boolean } {
  const { entrenador } = useSesion();
  const [jugadoras, setJugadoras] = useState<Jugadora[]>([]);
  const [cargando, setCargando] = useState(true);
  const uid = entrenador?.uid;

  useEffect(() => {
    if (!uid) return;
    return escucharJugadoras(uid, (lista) => {
      setJugadoras(lista);
      setCargando(false);
    });
  }, [uid]);

  return { jugadoras, cargando };
}
