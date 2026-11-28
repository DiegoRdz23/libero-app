// Subida y lectura de partidos terminados en Firestore (entrenadores/{uid}/partidos/{id}).
import { db } from "@/config/firebase";
import { resumirPartido } from "@/marcador/logica";
import { Partido, PartidoGuardado } from "@/marcador/tipos";
import { almacenDe } from "@/services/almacenLocal";
import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";

export type { PartidoGuardado };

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

// Escucha todos los partidos del entrenador. El orden y el filtro por temporada se hacen en el
// teléfono: así no hace falta crear índices compuestos en Firestore y la lista sirve sin señal.
// "desdeServidor" indica si la lista viene confirmada por el servidor (ver combinarPorId).
// includeMetadataChanges hace que también avise cuando solo cambia la conexión (por ejemplo, al perder
// la señal), aunque los partidos sean los mismos: así Inicio puede mostrar "Sin conexión".
export function escucharPartidos(
  uid: string,
  alCambiar: (partidos: PartidoGuardado[], desdeServidor: boolean) => void,
): () => void {
  return onSnapshot(
    coleccionPartidos(uid),
    { includeMetadataChanges: true },
    (instantanea) => {
      const partidos = instantanea.docs.map((d) => {
        // "guardadoEn" es un Timestamp de Firestore que la app no usa y no se puede guardar como JSON
        const { guardadoEn: _guardadoEn, ...partido } = d.data();
        return partido as PartidoGuardado;
      });
      alCambiar(partidos, !instantanea.metadata.fromCache);
    },
    // Si falla la lectura no se borra nada: se conserva lo que ya hay en el teléfono
    () => alCambiar([], false),
  );
}

// Sube uno por uno los partidos pendientes. Cada uno se quita de la lista solo cuando Firestore
// confirma que lo guardó. Se hace en secuencia porque "quitarPendiente" lee y reescribe la lista:
// si dos lo hicieran al mismo tiempo, uno podría deshacer el cambio del otro.
async function subirPendientes(uid: string): Promise<void> {
  const almacenPartido = almacenDe(uid);
  const pendientes = await almacenPartido.listarPendientes();
  for (const partido of pendientes) {
    try {
      await subirPartido(uid, partido);
      await almacenPartido.quitarPendiente(partido.id);
    } catch {
      // Se queda pendiente y se reintenta la próxima vez
    }
  }
}

// Sincronizaciones en curso por entrenador, y entrenadores que pidieron otra mientras tanto
const sincronizando = new Map<string, Promise<void>>();
const pedirOtraVez = new Set<string>();

// Sube los partidos que quedaron pendientes (por ejemplo, por falta de señal).
// Si ya hay una sincronización en curso no se arranca otra en paralelo: se anota que hay que
// repetir al terminar, para recoger los partidos que se guardaron mientras tanto.
export function sincronizarPendientes(uid: string): Promise<void> {
  const enCurso = sincronizando.get(uid);
  if (enCurso) {
    pedirOtraVez.add(uid);
    return enCurso;
  }

  const promesa = (async () => {
    try {
      do {
        pedirOtraVez.delete(uid);
        await subirPendientes(uid);
      } while (pedirOtraVez.has(uid));
    } finally {
      sincronizando.delete(uid);
    }
  })();
  sincronizando.set(uid, promesa);
  return promesa;
}

// Borra un partido terminado: de Firestore y, si todavía no se subía, de los pendientes del teléfono.
// No se espera al servidor para que funcione sin conexión.
export async function eliminarPartido(uid: string, id: string): Promise<void> {
  deleteDoc(doc(coleccionPartidos(uid), id)).catch(() => undefined);
  await almacenDe(uid).quitarPendiente(id);
}
