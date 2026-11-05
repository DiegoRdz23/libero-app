// Tipos del módulo de Entrenamientos (sección 5.5 del diseño y 8.2–8.3 del documento base).
// No importa nada de React ni de Firebase para poder probar la lógica con Node.

export type Fundamento =
  | "calentamiento"
  | "saque"
  | "recepcion"
  | "colocacion"
  | "ataque"
  | "bloqueo"
  | "defensa"
  | "juego"
  | "vueltaCalma";

export type Nivel = "todos" | "principiante" | "intermedio" | "avanzado";

// Ficha de un ejercicio de la biblioteca (molde del manual de ejercicios de la FIVB)
export interface Ejercicio {
  id: string;
  nombre: string;
  fundamento: Fundamento;
  nivel: Nivel;
  objetivo: string;
  descripcion: string;
  material: string;
  minutosSugeridos: number;
}

// Las tres partes de una sesión: calentamiento → parte principal → vuelta a la calma
export type IdBloque = "calentamiento" | "principal" | "vueltaCalma";

// Ejercicio dentro de un entrenamiento. Se copia el nombre para que el historial no cambie si la biblioteca cambia.
export interface EjercicioPlaneado {
  ejercicioId: string;
  nombre: string;
  minutos: number;
}

// Lo que se registra después del entrenamiento: cómo le fue al equipo
export interface RegistroEntrenamiento {
  convocadas: string[]; // ids de las jugadoras activas al registrar (el total de la asistencia)
  presentes: string[]; // ids de las que asistieron
  calificacion: number; // 1 a 5
  nota: string;
  registradoEn: string; // ISO 8601
}

export interface Entrenamiento {
  id: string;
  fecha: string; // fecha y hora de inicio, ISO 8601
  objetivo: string;
  bloques: Record<IdBloque, EjercicioPlaneado[]>;
  registro?: RegistroEntrenamiento;
}
