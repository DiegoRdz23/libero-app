// Contexto del partido en curso: guarda la lista de eventos, calcula el estado y lo respalda en el teléfono
// después de cada cambio, para no perder nada si la app se cierra a la mitad.
import { db } from "@/config/firebase";
import { useSesion } from "@/context/SesionContext";
import { useJugadoras } from "@/hooks/useJugadoras";
import { calcularEstado, puedeAgregar } from "@/marcador/logica";
import { completarPlantilla, crearPlantilla } from "@/marcador/plantilla";
import { EstadoPartido, Evento, Partido } from "@/marcador/tipos";
import { almacenDe } from "@/services/almacenLocal";
import { sincronizarPendientes } from "@/services/partidos";
import { collection, doc } from "firebase/firestore";
import { ReactNode, createContext, useContext, useEffect, useMemo, useRef, useState } from "react";

// La plantilla no la llena la pantalla: el contexto la copia del roster al iniciar el partido
export type DatosNuevoPartido = Omit<Partido, "id" | "fecha" | "temporadaId" | "eventos" | "plantilla">;

type ResultadoAgregar = { ok: true; estado: EstadoPartido } | { ok: false; motivo: string };

interface PartidoContextValue {
  partido: Partido | null;
  estado: EstadoPartido | null;
  cargando: boolean;
  iniciar: (datos: DatosNuevoPartido) => Promise<void>;
  agregar: (evento: Evento) => Promise<ResultadoAgregar>;
  deshacer: () => Promise<Evento | null>;
  guardarYTerminar: () => Promise<void>;
  descartar: () => Promise<void>;
}

const PartidoContext = createContext<PartidoContextValue | null>(null);

export function usePartido(): PartidoContextValue {
  const valor = useContext(PartidoContext);
  if (!valor) {
    throw new Error("usePartido debe usarse dentro de un <PartidoProvider />.");
  }
  return valor;
}

export function PartidoProvider({ children }: { children: ReactNode }) {
  const { entrenador } = useSesion();
  const { jugadoras } = useJugadoras();
  const uid = entrenador?.uid ?? null;
  const [partido, setPartido] = useState<Partido | null>(null);
  const [cargando, setCargando] = useState(true);

  // Copia síncrona del partido para que dos toques rápidos no trabajen sobre una versión vieja
  const partidoRef = useRef<Partido | null>(null);

  async function actualizar(nuevo: Partido | null) {
    partidoRef.current = nuevo;
    setPartido(nuevo);
    if (!uid) return;
    if (nuevo) {
      await almacenDe(uid).guardarEnCurso(nuevo);
    } else {
      await almacenDe(uid).borrarEnCurso();
    }
  }

  // Al iniciar sesión (o abrir la app) se recupera el partido que ese entrenador haya dejado a medias
  useEffect(() => {
    let vigente = true;
    const cargar = uid ? almacenDe(uid).cargarEnCurso() : Promise.resolve(null);
    cargar.then((guardado) => {
      if (!vigente) return;
      partidoRef.current = guardado;
      setPartido(guardado);
      setCargando(false);
    });
    return () => {
      vigente = false;
    };
  }, [uid]);

  const estado = useMemo(() => (partido ? calcularEstado(partido.reglas, partido.eventos) : null), [partido]);

  const valor: PartidoContextValue = {
    partido,
    estado,
    cargando,

    async iniciar(datos) {
      if (!entrenador) return;
      // El id se genera en el teléfono, así que funciona sin conexión
      const id = doc(collection(db, "entrenadores", entrenador.uid, "partidos")).id;
      await actualizar({
        ...datos,
        id,
        fecha: new Date().toISOString(),
        temporadaId: entrenador.temporadaActivaId,
        eventos: [],
        // Copia del roster de hoy, para que las estadísticas no cambien si luego se edita
        plantilla: crearPlantilla(jugadoras),
      });
    },

    async agregar(evento) {
      const actual = partidoRef.current;
      if (!actual) return { ok: false, motivo: "No hay un partido en curso." };
      const resultado = puedeAgregar(actual.reglas, actual.eventos, evento);
      if (!resultado.ok) return resultado;

      const nuevo: Partido = {
        ...actual,
        eventos: [...actual.eventos, evento],
        // Si entra alguien que no estaba en la plantilla (por ejemplo, dada de alta a mitad del partido)
        plantilla: completarPlantilla(actual.plantilla ?? [], [evento], jugadoras),
      };
      await actualizar(nuevo);
      return { ok: true, estado: calcularEstado(nuevo.reglas, nuevo.eventos) };
    },

    // Quita el último evento y lo regresa, para que la pantalla pueda decir qué se deshizo
    async deshacer() {
      const actual = partidoRef.current;
      if (!actual || actual.eventos.length === 0) return null;
      const quitado = actual.eventos[actual.eventos.length - 1];
      await actualizar({ ...actual, eventos: actual.eventos.slice(0, -1) });
      return quitado;
    },

    async guardarYTerminar() {
      const actual = partidoRef.current;
      if (!actual || !entrenador) return;
      // Se revisan todos los eventos por si el partido empezó antes de que existiera la plantilla
      const final: Partido = { ...actual, plantilla: completarPlantilla(actual.plantilla ?? [], actual.eventos, jugadoras) };
      // Primero queda como pendiente en el teléfono; luego se intenta subir sin bloquear la pantalla
      await almacenDe(entrenador.uid).agregarPendiente(final);
      await actualizar(null);
      sincronizarPendientes(entrenador.uid);
    },

    async descartar() {
      await actualizar(null);
    },
  };

  return <PartidoContext.Provider value={valor}>{children}</PartidoContext.Provider>;
}
