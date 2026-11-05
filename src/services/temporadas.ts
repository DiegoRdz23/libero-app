// Temporadas del entrenador en Firestore (entrenadores/{uid}/temporadas/{id}).
// Los partidos nuevos se guardan en la temporada activa, que se indica en el perfil del entrenador.
import { db } from "@/config/firebase";
import { collection, onSnapshot } from "firebase/firestore";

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
