// Lógica de la pantalla de Inicio ("Pizarra del entrenador", sección 4): saludo, actividad reciente
// y estado de sincronización. Funciones puras, probadas en logica.test.ts.
import { textoAsistencia } from "../entrenamientos/logica.ts";
import type { Entrenamiento } from "../entrenamientos/tipos";
import type { PartidoGuardado } from "../marcador/tipos";

// "Buenos días" hasta las 11:59, "Buenas tardes" hasta las 18:59 y "Buenas noches" el resto
export function saludo(ahora: Date): string {
  const hora = ahora.getHours();
  if (hora >= 5 && hora < 12) return "Buenos días";
  if (hora >= 12 && hora < 19) return "Buenas tardes";
  return "Buenas noches";
}

export function primerNombre(nombre: string): string {
  return nombre.trim().split(/\s+/)[0] ?? "";
}

// Largo máximo del nombre del equipo, para que quepa en el encabezado de Inicio
export const MAXIMO_NOMBRE_EQUIPO = 40;

// Revisa el nombre del equipo antes de guardarlo. Regresa el mensaje de error o null si es válido.
export function validarNombreEquipo(nombre: string): string | null {
  const limpio = nombre.trim();
  if (limpio.length === 0) return "Escribe el nombre del equipo.";
  if (limpio.length > MAXIMO_NOMBRE_EQUIPO) return `El nombre puede tener máximo ${MAXIMO_NOMBRE_EQUIPO} caracteres.`;
  return null;
}

export type TipoActividad = "victoria" | "derrota" | "pendiente" | "entrenamiento";

export interface Actividad {
  id: string;
  tipo: TipoActividad;
  titulo: string;
  detalle: string;
  fecha: string; // ISO 8601, para ordenar
}

// Últimos resultados y entrenamientos registrados, del más reciente al más viejo.
// Cada evento lleva texto suficiente para entenderse sin depender del color.
export function actividadReciente(partidos: PartidoGuardado[], entrenamientos: Entrenamiento[], limite: number): Actividad[] {
  const dePartidos: Actividad[] = partidos.map((p) => {
    const marcador = `${p.resumen.setsNuestro}–${p.resumen.setsRival}`;
    return {
      id: p.id,
      tipo: p.pendiente ? "pendiente" : p.resumen.ganado ? "victoria" : "derrota",
      titulo: `${p.resumen.ganado ? "Victoria" : "Derrota"} vs ${p.rival}`,
      detalle: p.pendiente ? `${marcador} · pendiente de subir` : marcador,
      fecha: p.fecha,
    };
  });

  const deEntrenamientos: Actividad[] = entrenamientos.flatMap((e) =>
    e.registro
      ? [
          {
            id: e.id,
            tipo: "entrenamiento" as const,
            titulo: "Entrenamiento registrado",
            detalle: `${e.objetivo} · asistencia ${textoAsistencia(e.registro)} · ${e.registro.calificacion} de 5`,
            fecha: e.registro.registradoEn,
          },
        ]
      : [],
  );

  return [...dePartidos, ...deEntrenamientos]
    .sort((a, b) => Date.parse(b.fecha) - Date.parse(a.fecha))
    .slice(0, limite);
}

export type TipoSincronizacion = "alDia" | "pendiente" | "sinConexion" | "conectando";

// Estado que se muestra en el encabezado de Inicio.
// - pendientes: partidos terminados que todavía no se suben a Firebase
// - enLinea: si Firestore confirmó los datos con el servidor
// - esperaCumplida: si ya pasaron unos segundos desde que abrió la app (para no mostrar
//   "Sin conexión" en el instante en que todavía se está conectando)
export function estadoSincronizacion(
  pendientes: number,
  enLinea: boolean,
  esperaCumplida: boolean,
): { tipo: TipoSincronizacion; texto: string } {
  if (pendientes > 0) {
    return { tipo: "pendiente", texto: `${pendientes} ${pendientes === 1 ? "partido pendiente" : "partidos pendientes"}` };
  }
  if (enLinea) return { tipo: "alDia", texto: "Sincronizado" };
  if (!esperaCumplida) return { tipo: "conectando", texto: "Conectando…" };
  return { tipo: "sinConexion", texto: "Sin conexión" };
}
