// Hook que mantiene el roster del entrenador actual sincronizado con Firestore.
// Además guarda una copia en el teléfono: sin señal (en el gimnasio) la caché de Firestore
// empieza vacía al abrir la app, y sin roster no se podría armar la alineación.
import { useSesion } from "@/context/SesionContext";
import { combinarRoster } from "@/roster/roster";
import { escucharJugadoras } from "@/services/jugadoras";
import { Jugadora } from "@/types/jugadora";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

export function useJugadoras(): { jugadoras: Jugadora[]; cargando: boolean } {
  const { entrenador } = useSesion();
  const [jugadoras, setJugadoras] = useState<Jugadora[]>([]);
  const [cargando, setCargando] = useState(true);
  const uid = entrenador?.uid;

  useEffect(() => {
    if (!uid) return;
    const clave = `voleibol:${uid}:roster`;
    let vigente = true;
    let actual: Jugadora[] = [];
    let copiaLeida = false; // ya se leyó la copia del teléfono
    let llegoServidor = false; // ya llegó la lista completa del servidor
    let llegoCache = false; // ya llegó algo de la caché de Firestore

    function publicar(listo: boolean) {
      if (!vigente) return;
      setJugadoras(actual);
      if (listo) setCargando(false);
    }

    // No se guarda en el teléfono hasta haber leído la copia anterior, para no reemplazarla
    // con una lista incompleta que venga de la caché de Firestore
    function respaldar() {
      if (copiaLeida || llegoServidor) {
        AsyncStorage.setItem(clave, JSON.stringify(actual)).catch(() => undefined);
      }
    }

    // 1. Copia guardada en el teléfono (sirve sin señal)
    AsyncStorage.getItem(clave)
      .then((texto) => {
        if (llegoServidor || !texto) return;
        const guardadas = JSON.parse(texto) as Jugadora[];
        // Lo que ya llegó de la caché de Firestore es más reciente: se aplica encima
        actual = combinarRoster(guardadas, actual, false);
      })
      .catch(() => undefined)
      .finally(() => {
        copiaLeida = true;
        respaldar();
        publicar(llegoServidor || llegoCache || actual.length > 0);
      });

    // 2. Firestore en tiempo real
    const dejarDeEscuchar = escucharJugadoras(uid, (recibidas, desdeServidor) => {
      if (desdeServidor) llegoServidor = true;
      else llegoCache = true;
      actual = combinarRoster(actual, recibidas, desdeServidor);
      respaldar();
      publicar(desdeServidor || copiaLeida);
    });

    return () => {
      vigente = false;
      dejarDeEscuchar();
    };
  }, [uid]);

  return { jugadoras, cargando };
}
