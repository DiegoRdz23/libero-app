// Perfil del entrenador, guardado en Firestore en entrenadores/{uid}
export interface Entrenador {
  uid: string;
  nombre: string;
  correo: string;
  nombreEquipo: string;
  temporadaActivaId: string;
}
