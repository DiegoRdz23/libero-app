// Subida y lectura de partidos terminados en Firestore (entrenadores/{uid}/partidos/{id}).
import { db } from "@/config/firebase";
import { resumirPartido } from "@/marcador/logica";
import { Partido, ResumenPartido } from "@/marcador/tipos";
import { almacenDe } from "@/services/almacenLocal";
import { collection, doc, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc } from "firebase/firestore";

export type PartidoGuardado = Partido & { resumen: ResumenPartido };

function coleccionPartidos(uid: string) {
  return collection(db, "entrenadores", uid, "partidos");
}

// Firestore no acepta campos con valor undefined; JSON los elimina
function sinIndefinidos<T>(valor: T): T {
  return JSON.parse(JSON.stringify(valor)) as T;
}

// La promesa se cumple solo cuando el servidor confirma la escritura
export async function subirPartido(uid: string, partido: Partido): Promise<void> {
  await setDoc(doc(coleccionPartidos(uid), partido.id), {
    ...sinIndefinidos(partido),
    resumen: resumirPartido(partido),
    guardadoEn: serverTimestamp(),
  });
}

// Escucha los partidos más recientes, del más nuevo al más viejo
export function escucharUltimosPartidos(
  uid: string,
  limite: number,
  alCambiar: (partidos: PartidoGuardado[]) => void,
): () => void {
  const consulta = query(coleccionPartidos(uid), orderBy("fecha", "desc"), limit(limite));
  return onSnapshot(
    consulta,
    (instantanea) => alCambiar(instantanea.docs.map((d) => d.data() as PartidoGuardado)),
    () => alCambiar([]),
  );
}

// Sube los partidos que quedaron pendientes (por ejemplo, por falta de señal).
// Cada uno se quita de la lista solo cuando Firestore confirma que lo guardó.
export async function sincronizarPendientes(uid: string): Promise<void> {
  const almacenPartido = almacenDe(uid);
  const pendientes = await almacenPartido.listarPendientes();
  await Promise.all(
    pendientes.map(async (partido) => {
      try {
        await subirPartido(uid, partido);
        await almacenPartido.quitarPendiente(partido.id);
      } catch {
        // Se queda pendiente y se reintenta la próxima vez
      }
    }),
  );
}
