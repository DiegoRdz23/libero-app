// Reglas del roster que no dependen de React ni de Firebase, para poder probarlas con Node.
import { combinarPorId } from "../datos/combinar.ts";
import type { Jugadora, Rol } from "../types/jugadora";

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

// Orden del roster: por número de camiseta
export function compararPorNumero(a: Jugadora, b: Jugadora): number {
  return a.numero - b.numero;
}

// Junta el roster guardado en el teléfono con lo que llegó de Firestore (ver combinarPorId)
// y lo deja ordenado por número de camiseta.
export function combinarRoster(guardado: Jugadora[], recibido: Jugadora[], desdeServidor: boolean): Jugadora[] {
  return combinarPorId(guardado, recibido, desdeServidor).sort(compararPorNumero);
}

// Nombre de cada grupo del roster, en el orden en que se muestran
const GRUPOS_ROL: { rol: Rol; titulo: string }[] = [
  { rol: "colocadora", titulo: "Colocadoras" },
  { rol: "opuesta", titulo: "Opuestas" },
  { rol: "central", titulo: "Centrales" },
  { rol: "receptora", titulo: "Receptoras-atacantes" },
  { rol: "libero", titulo: "Líberos" },
];

// Roster como plantilla del equipo: las activas agrupadas por rol y las inactivas al final.
// Los grupos vacíos no se incluyen.
export function agruparPorRol(jugadoras: Jugadora[]): { titulo: string; data: Jugadora[] }[] {
  const activas = jugadoras.filter((j) => j.activa);
  const grupos = GRUPOS_ROL.map(({ rol, titulo }) => ({ titulo, data: activas.filter((j) => j.rol === rol) }));
  grupos.push({ titulo: "Inactivas", data: jugadoras.filter((j) => !j.activa) });
  return grupos.filter((g) => g.data.length > 0);
}
