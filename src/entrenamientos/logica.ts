// Lógica del módulo de Entrenamientos: duración, próximo entrenamiento, historial y validaciones.
// Son funciones puras, sin React ni Firebase, y se prueban en logica.test.ts.
import type { Entrenamiento, IdBloque, RegistroEntrenamiento } from "./tipos";

export const BLOQUES: { id: IdBloque; titulo: string }[] = [
  { id: "calentamiento", titulo: "Calentamiento" },
  { id: "principal", titulo: "Parte principal" },
  { id: "vueltaCalma", titulo: "Vuelta a la calma" },
];

// Nombres cortos en español; se arman a mano para que el texto sea igual en cualquier teléfono
const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

const MINUTO_EN_MS = 60 * 1000;
const MINUTOS_MAXIMOS = 180;

// Minutos totales del entrenamiento (suma de los tres bloques)
export function duracionTotal(entrenamiento: Entrenamiento): number {
  return BLOQUES.reduce(
    (total, { id }) => total + entrenamiento.bloques[id].reduce((suma, ejercicio) => suma + ejercicio.minutos, 0),
    0,
  );
}

// Medianoche del día de una fecha, en hora local
function inicioDelDia(fecha: Date): Date {
  return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
}

// "Hoy", "Mañana" o la fecha corta, por ejemplo "jue 12 nov"
export function etiquetaDia(fecha: Date, ahora: Date): string {
  const hoy = inicioDelDia(ahora);
  const manana = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1);
  const dia = inicioDelDia(fecha).getTime();
  if (dia === hoy.getTime()) return "Hoy";
  if (dia === manana.getTime()) return "Mañana";
  return `${DIAS[fecha.getDay()]} ${fecha.getDate()} ${MESES[fecha.getMonth()]}`;
}

// "07:05", "18:30"
export function horaCorta(fecha: Date): string {
  const dosDigitos = (n: number) => String(n).padStart(2, "0");
  return `${dosDigitos(fecha.getHours())}:${dosDigitos(fecha.getMinutes())}`;
}

// Un entrenamiento terminó cuando ya pasó su hora de inicio más su duración
function haTerminado(entrenamiento: Entrenamiento, ahora: Date): boolean {
  const fin = Date.parse(entrenamiento.fecha) + duracionTotal(entrenamiento) * MINUTO_EN_MS;
  return fin <= ahora.getTime();
}

function compararPorFecha(a: Entrenamiento, b: Entrenamiento): number {
  return Date.parse(a.fecha) - Date.parse(b.fecha);
}

// Próximos (del más cercano al más lejano) y pasados (del más reciente al más viejo).
// Un entrenamiento que está ocurriendo ahora cuenta como próximo.
export function separarEntrenamientos(
  lista: Entrenamiento[],
  ahora: Date,
): { proximos: Entrenamiento[]; pasados: Entrenamiento[] } {
  const ordenados = [...lista].sort(compararPorFecha);
  return {
    proximos: ordenados.filter((e) => !haTerminado(e, ahora)),
    pasados: ordenados.filter((e) => haTerminado(e, ahora)).reverse(),
  };
}

// El entrenamiento más cercano que todavía no termina, o null si no hay
export function proximoEntrenamiento(lista: Entrenamiento[], ahora: Date): Entrenamiento | null {
  return separarEntrenamientos(lista, ahora).proximos[0] ?? null;
}

// Regresa un mensaje de error, o null si el entrenamiento se puede guardar
export function validarEntrenamiento(entrenamiento: Entrenamiento): string | null {
  if (!entrenamiento.objetivo.trim()) return "Escribe el objetivo del entrenamiento.";
  const ejercicios = BLOQUES.flatMap(({ id }) => entrenamiento.bloques[id]);
  if (ejercicios.length === 0) return "Agrega al menos un ejercicio.";
  const minutosValidos = ejercicios.every((e) => Number.isInteger(e.minutos) && e.minutos >= 1 && e.minutos <= MINUTOS_MAXIMOS);
  if (!minutosValidos) return `Los minutos de cada ejercicio deben ir del 1 al ${MINUTOS_MAXIMOS}.`;
  return null;
}

// Hora propuesta para un entrenamiento nuevo: mañana a las 18:00
export function horarioSugerido(ahora: Date): Date {
  return new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1, 18, 0);
}

// La misma hora una semana después (al duplicar un entrenamiento)
export function enUnaSemana(fecha: Date): Date {
  return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() + 7, fecha.getHours(), fecha.getMinutes());
}

// Cambia solo el día de "base" (conserva la hora); se usa con el selector de fecha
export function cambiarDia(base: Date, dia: Date): Date {
  return new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), base.getHours(), base.getMinutes());
}

// Cambia solo la hora de "base" (conserva el día); se usa con el selector de hora
export function cambiarHora(base: Date, hora: Date): Date {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate(), hora.getHours(), hora.getMinutes());
}

// Entrenamiento nuevo sin ejercicios
export function entrenamientoVacio(id: string, fecha: Date): Entrenamiento {
  return { id, fecha: fecha.toISOString(), objetivo: "", bloques: { calentamiento: [], principal: [], vueltaCalma: [] } };
}

// Copia el plan de un entrenamiento en otra fecha. No copia el registro, porque esa sesión aún no ocurre.
export function duplicarEntrenamiento(original: Entrenamiento, id: string, fecha: Date): Entrenamiento {
  return {
    id,
    fecha: fecha.toISOString(),
    objetivo: original.objetivo,
    bloques: {
      calentamiento: original.bloques.calentamiento.map((e) => ({ ...e })),
      principal: original.bloques.principal.map((e) => ({ ...e })),
      vueltaCalma: original.bloques.vueltaCalma.map((e) => ({ ...e })),
    },
  };
}

// "11/12" (presentes sobre convocadas) o "Sin registrar"
export function textoAsistencia(registro: RegistroEntrenamiento | undefined): string {
  if (!registro) return "Sin registrar";
  return `${registro.presentes.length}/${registro.convocadas.length}`;
}
