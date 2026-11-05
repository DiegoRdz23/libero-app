// Entrenamientos en Firestore (entrenadores/{uid}/entrenamientos/{id}).
// Las escrituras no esperan la confirmación del servidor para que funcionen sin conexión:
// Firestore las guarda y las sube cuando vuelve la señal.
import { db } from "@/config/firebase";
import { Entrenamiento } from "@/entrenamientos/tipos";
import { collection, deleteDoc, doc, onSnapshot, setDoc } from "firebase/firestore";

function coleccionEntrenamientos(uid: string) {
  return collection(db, "entrenadores", uid, "entrenamientos");
}

// Id nuevo generado en el teléfono (funciona sin conexión)
export function nuevoIdEntrenamiento(uid: string): string {
  return doc(coleccionEntrenamientos(uid)).id;
}

export function escucharEntrenamientos(
  uid: string,
  alCambiar: (entrenamientos: Entrenamiento[], desdeServidor: boolean) => void,
): () => void {
  return onSnapshot(
    coleccionEntrenamientos(uid),
    (instantanea) => {
      const lista = instantanea.docs.map((d) => ({ ...(d.data() as Omit<Entrenamiento, "id">), id: d.id }));
      alCambiar(lista, !instantanea.metadata.fromCache);
    },
    () => alCambiar([], false),
  );
}

// Firestore no acepta campos con valor undefined (por ejemplo, un registro vacío); JSON los elimina
function sinIndefinidos<T>(valor: T): T {
  return JSON.parse(JSON.stringify(valor)) as T;
}

export function guardarEntrenamiento(uid: string, entrenamiento: Entrenamiento): void {
  const { id, ...datos } = entrenamiento;
  setDoc(doc(coleccionEntrenamientos(uid), id), sinIndefinidos(datos)).catch(() => undefined);
}

export function borrarEntrenamiento(uid: string, id: string): void {
  deleteDoc(doc(coleccionEntrenamientos(uid), id)).catch(() => undefined);
}
