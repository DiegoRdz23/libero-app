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
