// Hook genérico para leer una colección de Firestore del entrenador y guardar una copia en el teléfono.
// Sin señal (en el gimnasio) la caché de Firestore empieza vacía al abrir la app; con la copia local
// la app sigue mostrando el roster, los partidos o los entrenamientos.
import { useSesion } from "@/context/SesionContext";
import { combinarPorId } from "@/datos/combinar";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

// Describe de dónde salen los datos. Debe declararse fuera de los componentes para que no cambie en cada render.
export interface FuenteColeccion<T extends { id: string }> {
  nombre: string; // parte de la clave en el teléfono: voleibol:{uid}:{nombre}
  escuchar: (uid: string, alCambiar: (datos: T[], desdeServidor: boolean) => void) => () => void;
  comparar: (a: T, b: T) => number; // orden en que se muestran
}

export function useColeccionLocal<T extends { id: string }>(
  fuente: FuenteColeccion<T>,
): { datos: T[]; cargando: boolean; enLinea: boolean } {
  const { entrenador } = useSesion();
  const [datos, setDatos] = useState<T[]>([]);
  const [cargando, setCargando] = useState(true);
  // true si los últimos datos los confirmó el servidor; false si vienen solo del teléfono (sin conexión)
  const [enLinea, setEnLinea] = useState(false);
  const uid = entrenador?.uid;

  useEffect(() => {
    if (!uid) return;
    const clave = `voleibol:${uid}:${fuente.nombre}`;
    let vigente = true;
    let actual: T[] = [];
    let copiaLeida = false; // ya se leyó la copia del teléfono
    let llegoServidor = false; // ya llegó la lista completa del servidor
    let llegoCache = false; // ya llegó algo de la caché de Firestore

    function publicar(listo: boolean) {
      if (!vigente) return;
      setDatos(actual);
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
        const guardados = JSON.parse(texto) as T[];
        // Lo que ya llegó de la caché de Firestore es más reciente: se aplica encima
        actual = combinarPorId(guardados, actual, false).sort(fuente.comparar);
      })
      .catch(() => undefined)
      .finally(() => {
        copiaLeida = true;
        respaldar();
        publicar(llegoServidor || llegoCache || actual.length > 0);
      });

    // 2. Firestore en tiempo real
    const dejarDeEscuchar = fuente.escuchar(uid, (recibidos, desdeServidor) => {
      if (desdeServidor) llegoServidor = true;
      else llegoCache = true;
      if (vigente) setEnLinea(desdeServidor);
      actual = combinarPorId(actual, recibidos, desdeServidor).sort(fuente.comparar);
      respaldar();
      publicar(desdeServidor || copiaLeida);
    });

    return () => {
      vigente = false;
      dejarDeEscuchar();
    };
  }, [uid, fuente]);

  return { datos, cargando, enLinea };
}
