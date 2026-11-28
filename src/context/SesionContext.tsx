// Contexto de sesión: sabe qué entrenador inició sesión y expone iniciar sesión, crear cuenta y salir.
import { auth } from "@/config/firebase";
import {
  cambiarNombreEquipo as cambiarNombreEquipoServicio,
  cerrarSesion as cerrarSesionServicio,
  crearCuenta as crearCuentaServicio,
  DatosCuenta,
  iniciarSesion as iniciarSesionServicio,
  mensajeErrorAuth,
  obtenerPerfil,
} from "@/services/auth";
import { activarTemporada } from "@/services/temporadas";
import { Entrenador } from "@/types/entrenador";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { onAuthStateChanged } from "firebase/auth";
import { ReactNode, createContext, useContext, useEffect, useMemo, useRef, useState } from "react";

// El perfil se guarda también en el teléfono para poder abrir la app sin internet (en el gimnasio)
const CLAVE_PERFIL = "voleibol:perfil";

interface SesionContextValue {
  entrenador: Entrenador | null;
  cargando: boolean;
  error: string | null;
  iniciarSesion: (correo: string, contrasena: string) => Promise<boolean>;
  crearCuenta: (datos: DatosCuenta) => Promise<boolean>;
  cerrarSesion: () => Promise<void>;
  cambiarTemporadaActiva: (temporadaId: string) => Promise<void>;
  cambiarNombreEquipo: (nombreEquipo: string) => Promise<void>;
}

const SesionContext = createContext<SesionContextValue | null>(null);

export function useSesion(): SesionContextValue {
  const valor = useContext(SesionContext);
  if (!valor) {
    throw new Error("useSesion debe usarse dentro de un <SesionProvider />.");
  }
  return valor;
}

// Pide el perfil a Firestore; si no hay conexión, usa la copia guardada en el teléfono
async function cargarPerfil(uid: string): Promise<Entrenador | null> {
  try {
    const perfil = await obtenerPerfil(uid);
    if (perfil) await AsyncStorage.setItem(CLAVE_PERFIL, JSON.stringify(perfil));
    return perfil;
  } catch (error) {
    const guardado = await AsyncStorage.getItem(CLAVE_PERFIL);
    const perfil = guardado ? (JSON.parse(guardado) as Entrenador) : null;
    if (perfil?.uid === uid) return perfil;
    throw error;
  }
}

export function SesionProvider({ children }: { children: ReactNode }) {
  const [entrenador, setEntrenador] = useState<Entrenador | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Mientras se crea una cuenta, el perfil todavía no existe: el listener debe esperar
  const creandoCuenta = useRef(false);

  useEffect(() => {
    return onAuthStateChanged(auth, async (usuario) => {
      if (creandoCuenta.current) return;

      if (!usuario) {
        setEntrenador(null);
        setCargando(false);
        return;
      }

      try {
        const perfil = await cargarPerfil(usuario.uid);
        if (perfil) {
          setEntrenador(perfil);
          setError(null);
        } else {
          await cerrarSesionServicio();
          setEntrenador(null);
          setError("Tu cuenta no tiene un perfil de equipo. Toca “Crea una” y usa el mismo correo y contraseña para completarlo.");
        }
      } catch {
        await cerrarSesionServicio();
        setEntrenador(null);
        setError("No se pudo cargar tu perfil. Revisa tu conexión e inténtalo de nuevo.");
      } finally {
        setCargando(false);
      }
    });
  }, []);

  const valor = useMemo<SesionContextValue>(
    () => ({
      entrenador,
      cargando,
      error,

      async iniciarSesion(correo, contrasena) {
        setError(null);
        try {
          await iniciarSesionServicio(correo, contrasena);
          return true;
        } catch (err) {
          setError(mensajeErrorAuth(err));
          return false;
        }
      },

      async crearCuenta(datos) {
        setError(null);
        creandoCuenta.current = true;
        try {
          await crearCuentaServicio(datos);
          const uid = auth.currentUser?.uid;
          const perfil = uid ? await cargarPerfil(uid) : null;
          setEntrenador(perfil);
          return perfil !== null;
        } catch (err) {
          setError(mensajeErrorAuth(err));
          // Si el usuario se creó pero el perfil falló, se cierra la sesión para no quedar a medias
          if (auth.currentUser) await cerrarSesionServicio();
          return false;
        } finally {
          creandoCuenta.current = false;
          setCargando(false);
        }
      },

      async cerrarSesion() {
        setError(null);
        await AsyncStorage.removeItem(CLAVE_PERFIL);
        await cerrarSesionServicio();
      },

      // Cambia la temporada donde se guardan los partidos nuevos: en Firestore, en la copia
      // del perfil en el teléfono y en memoria, para que funcione aunque no haya señal
      async cambiarTemporadaActiva(temporadaId) {
        if (!entrenador) return;
        const actualizado = { ...entrenador, temporadaActivaId: temporadaId };
        activarTemporada(entrenador.uid, temporadaId);
        setEntrenador(actualizado);
        await AsyncStorage.setItem(CLAVE_PERFIL, JSON.stringify(actualizado));
      },

      // Cambia el nombre del equipo con el mismo patrón: Firestore, copia en el teléfono y memoria
      async cambiarNombreEquipo(nombreEquipo) {
        if (!entrenador) return;
        const actualizado = { ...entrenador, nombreEquipo };
        cambiarNombreEquipoServicio(entrenador.uid, nombreEquipo);
        setEntrenador(actualizado);
        await AsyncStorage.setItem(CLAVE_PERFIL, JSON.stringify(actualizado));
      },
    }),
    [entrenador, cargando, error],
  );

  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>;
}
