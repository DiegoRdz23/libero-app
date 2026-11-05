// Temporadas del entrenador en Firestore (entrenadores/{uid}/temporadas/{id}).
// Los partidos nuevos se guardan en la temporada activa, que se indica en el perfil del entrenador.
import { db } from "@/config/firebase";
import { collection, doc, onSnapshot, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";

export interface Temporada {
  id: string;
  nombre: string;
}

export function escucharTemporadas(
  uid: string,
  alCambiar: (temporadas: Temporada[], desdeServidor: boolean) => void,
): () => void {
  return onSnapshot(
    collection(db, "entrenadores", uid, "temporadas"),
    (instantanea) => {
      const temporadas = instantanea.docs.map((d) => ({ id: d.id, nombre: String(d.data().nombre ?? "Temporada") }));
      alCambiar(temporadas, !instantanea.metadata.fromCache);
    },
    () => alCambiar([], false),
  );
}

// Crea una temporada y regresa su id. No espera al servidor para que funcione sin conexión.
export function crearTemporada(uid: string, nombre: string): string {
  const referencia = doc(collection(db, "entrenadores", uid, "temporadas"));
  setDoc(referencia, { nombre: nombre.trim(), creadaEn: serverTimestamp() }).catch(() => undefined);
  return referencia.id;
}

// Marca la temporada en la que se guardarán los partidos nuevos (campo del perfil del entrenador)
export function activarTemporada(uid: string, temporadaId: string): void {
  updateDoc(doc(db, "entrenadores", uid), { temporadaActivaId: temporadaId }).catch(() => undefined);
}
