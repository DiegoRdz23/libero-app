// Reglas del roster que no dependen de React ni de Firebase, para poder probarlas con Node.
import type { Jugadora } from "../types/jugadora";

// Regresa un mensaje de error, o null si la jugadora es válida.
// "id" es el de la jugadora que se está editando, para que no choque consigo misma.
export function validarJugadora(jugadora: Omit<Jugadora, "id">, otras: Jugadora[], id?: string): string | null {
  if (!jugadora.nombre.trim()) return "Escribe el nombre";
  if (!Number.isInteger(jugadora.numero) || jugadora.numero < 1 || jugadora.numero > 99) {
    return "El número debe ir del 1 al 99";
  }
  const repetida = otras.some(
    (otra) => otra.id !== id && otra.activa && jugadora.activa && otra.numero === jugadora.numero,
  );
  if (repetida) return `Ya hay una jugadora activa con el número ${jugadora.numero}`;
  return null;
}

// Junta el roster guardado en el teléfono con lo que acaba de llegar de Firestore.
// - Si los datos vienen del servidor, son la lista completa y reemplazan a la guardada.
// - Si vienen de la caché de Firestore (sin señal), pueden estar incompletos: en React Native esa
//   caché vive en memoria y al reabrir la app está vacía. Por eso solo se agregan o actualizan
//   jugadoras, sin borrar las que ya estaban guardadas en el teléfono.
export function combinarRoster(guardado: Jugadora[], recibido: Jugadora[], desdeServidor: boolean): Jugadora[] {
  if (desdeServidor) return ordenarPorNumero(recibido);

  const porId = new Map(guardado.map((j) => [j.id, j]));
  for (const jugadora of recibido) porId.set(jugadora.id, jugadora);
  return ordenarPorNumero([...porId.values()]);
}

function ordenarPorNumero(jugadoras: Jugadora[]): Jugadora[] {
  return [...jugadoras].sort((a, b) => a.numero - b.numero);
}
