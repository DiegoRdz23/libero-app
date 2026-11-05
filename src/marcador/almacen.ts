// Guarda en el teléfono el partido en curso y los partidos terminados que faltan por subir a Firebase.
// Recibe el almacén (AsyncStorage en la app, un Map en las pruebas) para no depender de React Native.
// Las claves llevan el uid del entrenador: si otro entrenador inicia sesión en el mismo teléfono,
// no ve ni sube los partidos del anterior.
import type { Partido } from "./tipos";

export interface AlmacenClaveValor {
  getItem(k: string): Promise<string | null>;
  setItem(k: string, v: string): Promise<void>;
  removeItem(k: string): Promise<void>;
}

// Lee y convierte un JSON; si falta o está dañado regresa null en lugar de lanzar error
async function leerJson<T>(almacen: AlmacenClaveValor, clave: string): Promise<T | null> {
  const texto = await almacen.getItem(clave);
  if (texto === null) return null;
  try {
    return JSON.parse(texto) as T;
  } catch {
    return null;
  }
}

export function crearAlmacenPartido(almacen: AlmacenClaveValor, uid: string) {
  const CLAVE_EN_CURSO = `voleibol:${uid}:partidoEnCurso`;
  const CLAVE_PENDIENTES = `voleibol:${uid}:partidosPendientes`;

  async function listarPendientes(): Promise<Partido[]> {
    const pendientes = await leerJson<Partido[]>(almacen, CLAVE_PENDIENTES);
    return Array.isArray(pendientes) ? pendientes : [];
  }

  return {
    async guardarEnCurso(p: Partido): Promise<void> {
      await almacen.setItem(CLAVE_EN_CURSO, JSON.stringify(p));
    },

    async cargarEnCurso(): Promise<Partido | null> {
      return leerJson<Partido>(almacen, CLAVE_EN_CURSO);
    },

    async borrarEnCurso(): Promise<void> {
      await almacen.removeItem(CLAVE_EN_CURSO);
    },

    // Si el partido ya estaba pendiente se reemplaza, para no subirlo dos veces
    async agregarPendiente(p: Partido): Promise<void> {
      const pendientes = (await listarPendientes()).filter((otro) => otro.id !== p.id);
      await almacen.setItem(CLAVE_PENDIENTES, JSON.stringify([...pendientes, p]));
    },

    listarPendientes,

    async quitarPendiente(id: string): Promise<void> {
      const pendientes = (await listarPendientes()).filter((p) => p.id !== id);
      await almacen.setItem(CLAVE_PENDIENTES, JSON.stringify(pendientes));
    },
  };
}

export type AlmacenPartido = ReturnType<typeof crearAlmacenPartido>;
