// Lectura y guardado del roster en Firestore.
import { db } from "@/config/firebase";
import { Jugadora } from "@/types/jugadora";
import { collection, doc, onSnapshot, orderBy, query, setDoc } from "firebase/firestore";

function coleccionJugadoras(uid: string) {
  return collection(db, "entrenadores", uid, "jugadoras");
}

// Escucha el roster en tiempo real, ordenado por número de camiseta
export function escucharJugadoras(uid: string, alCambiar: (jugadoras: Jugadora[]) => void): () => void {
  const consulta = query(coleccionJugadoras(uid), orderBy("numero"));
  return onSnapshot(
    consulta,
    (instantanea) => {
      alCambiar(instantanea.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Jugadora, "id">) })));
    },
    () => alCambiar([]),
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

// Regresa un mensaje de error, o null si la jugadora es válida
export function validarJugadora(jugadora: Omit<Jugadora, "id">, otras: Jugadora[], id?: string): string | null {
  if (!jugadora.nombre.trim()) return "Escribe el nombre";
  if (!Number.isInteger(jugadora.numero) || jugadora.numero < 1 || jugadora.numero > 99) {
    return "El número debe ir del 1 al 99";
  }
  const repetida = otras.some((otra) => otra.id !== id && otra.activa && jugadora.activa && otra.numero === jugadora.numero);
  if (repetida) return `Ya hay una jugadora activa con el número ${jugadora.numero}`;
  return null;
}
