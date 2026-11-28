// Inicio de sesión, registro y lectura del perfil del entrenador en Firebase.
import { auth, db } from "@/config/firebase";
import { Entrenador } from "@/types/entrenador";
import { FirebaseError } from "firebase/app";
import {
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { collection, doc, getDoc, serverTimestamp, updateDoc, writeBatch } from "firebase/firestore";

export interface DatosCuenta {
  nombre: string;
  nombreEquipo: string;
  correo: string;
  contrasena: string;
}

export async function iniciarSesion(correo: string, contrasena: string): Promise<void> {
  await signInWithEmailAndPassword(auth, correo.trim(), contrasena);
}

// Crea el usuario o, si ya existe pero se quedó sin perfil, lo recupera con su contraseña.
// Puede pasar si la primera vez se creó el usuario y falló la escritura del perfil (por ejemplo, se cortó la señal):
// sin esto, el correo quedaría "en uso" y no se podría volver a registrar.
async function obtenerUsuarioParaRegistro(correo: string, contrasena: string): Promise<User> {
  try {
    const { user } = await createUserWithEmailAndPassword(auth, correo, contrasena);
    return user;
  } catch (error) {
    if (!(error instanceof FirebaseError) || error.code !== "auth/email-already-in-use") throw error;
    // Si la contraseña no coincide, se informa el error original ("Ya existe una cuenta con ese correo")
    const { user } = await signInWithEmailAndPassword(auth, correo, contrasena).catch(() => {
      throw error;
    });
    // Si ya tiene perfil, en realidad es una cuenta completa: se cierra sesión y se informa que ya existe
    if (await obtenerPerfil(user.uid)) {
      await signOut(auth);
      throw error;
    }
    return user;
  }
}

// Crea el usuario y, en una sola escritura, su perfil y su primera temporada
export async function crearCuenta(datos: DatosCuenta): Promise<void> {
  const user = await obtenerUsuarioParaRegistro(datos.correo.trim(), datos.contrasena);

  const perfilRef = doc(db, "entrenadores", user.uid);
  const temporadaRef = doc(collection(perfilRef, "temporadas"));
  const lote = writeBatch(db);

  lote.set(temporadaRef, {
    nombre: `Temporada ${new Date().getFullYear()}`,
    creadaEn: serverTimestamp(),
  });
  lote.set(perfilRef, {
    nombre: datos.nombre.trim(),
    correo: datos.correo.trim(),
    nombreEquipo: datos.nombreEquipo.trim(),
    temporadaActivaId: temporadaRef.id,
    creadoEn: serverTimestamp(),
  });

  await lote.commit();
}

// Cambia el nombre del equipo en el perfil. No se espera al servidor para que funcione sin señal:
// Firestore lo sube cuando vuelve la conexión.
export function cambiarNombreEquipo(uid: string, nombreEquipo: string): void {
  updateDoc(doc(db, "entrenadores", uid), { nombreEquipo }).catch(() => undefined);
}

export async function cerrarSesion(): Promise<void> {
  await signOut(auth);
}

export async function obtenerPerfil(uid: string): Promise<Entrenador | null> {
  const instantanea = await getDoc(doc(db, "entrenadores", uid));
  if (!instantanea.exists()) return null;
  const datos = instantanea.data();
  return {
    uid,
    nombre: datos.nombre,
    correo: datos.correo,
    nombreEquipo: datos.nombreEquipo,
    temporadaActivaId: datos.temporadaActivaId,
  };
}

// Traduce los errores de Firebase Auth a mensajes en español para el usuario
export function mensajeErrorAuth(error: unknown): string {
  const codigo = error instanceof FirebaseError ? error.code : "";
  switch (codigo) {
    case "auth/invalid-credential":
      return "El correo o la contraseña no son correctos.";
    case "auth/email-already-in-use":
      return "Ya existe una cuenta con ese correo.";
    case "auth/weak-password":
      return "La contraseña debe tener al menos 6 caracteres.";
    case "auth/invalid-email":
      return "El correo no tiene un formato válido.";
    case "auth/network-request-failed":
      return "No hay conexión a internet. Inténtalo de nuevo.";
    default:
      return "Ocurrió un error inesperado. Inténtalo de nuevo.";
  }
}
