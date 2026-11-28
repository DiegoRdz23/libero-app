// Lectura y guardado del roster en Firestore.
import { db } from "@/config/firebase";
import { Jugadora } from "@/types/jugadora";
import { collection, deleteDoc, doc, onSnapshot, orderBy, query, setDoc } from "firebase/firestore";

function coleccionJugadoras(uid: string) {
  return collection(db, "entrenadores", uid, "jugadoras");
}

// Escucha el roster en tiempo real, ordenado por número de camiseta.
// "desdeServidor" indica si la lista viene confirmada por el servidor (completa) o de la caché
// local de Firestore, que sin señal puede estar vacía o incompleta.
export function escucharJugadoras(
  uid: string,
  alCambiar: (jugadoras: Jugadora[], desdeServidor: boolean) => void,
): () => void {
  const consulta = query(coleccionJugadoras(uid), orderBy("numero"));
  return onSnapshot(
    consulta,
    (instantanea) => {
      const jugadoras = instantanea.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Jugadora, "id">) }));
      alCambiar(jugadoras, !instantanea.metadata.fromCache);
    },
    // Si falla la lectura no se borra nada: se conserva lo que ya hay en el teléfono
    () => alCambiar([], false),
  );
}

// Crea una jugadora (sin id) o actualiza la existente (con id). Regresa el id.
// No se espera la confirmación del servidor para que funcione sin conexión.
export async function guardarJugadora(uid: string, jugadora: Omit<Jugadora, "id">, id?: string): Promise<string> {
  if (id) {
    setDoc(doc(coleccionJugadoras(uid), id), jugadora).catch(() => undefined);
    return id;
  }
  const referencia = doc(coleccionJugadoras(uid));
  setDoc(referencia, jugadora).catch(() => undefined);
  return referencia.id;
}

// Borra un jugador del roster. Los partidos pasados no cambian porque guardan su propia copia
// de la plantilla. Tampoco se espera al servidor, para que funcione sin conexión.
export function eliminarJugadora(uid: string, id: string): void {
  deleteDoc(doc(coleccionJugadoras(uid), id)).catch(() => undefined);
}
