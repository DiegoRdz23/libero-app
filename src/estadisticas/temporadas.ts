// Reglas para crear temporadas (sección 5.3 del diseño). Funciones puras, probadas en temporadas.test.ts.
import { normalizarRival } from "./calculos.ts";

interface TemporadaConNombre {
  id: string;
  nombre: string;
}

// Se compara sin mayúsculas, espacios extra ni acentos (la misma normalización que los rivales)
function mismoNombre(a: string, b: string): boolean {
  return normalizarRival(a) === normalizarRival(b);
}

// Regresa un mensaje de error, o null si el nombre se puede usar
export function validarNombreTemporada(nombre: string, existentes: TemporadaConNombre[]): string | null {
  if (!nombre.trim()) return "Escribe el nombre de la temporada.";
  if (existentes.some((t) => mismoNombre(t.nombre, nombre))) return "Ya existe una temporada con ese nombre.";
  return null;
}

// "Temporada <año>" empezando en el año indicado, saltando los que ya existan
export function nombreSugerido(existentes: TemporadaConNombre[], anio: number): string {
  let candidato = anio;
  while (existentes.some((t) => mismoNombre(t.nombre, `Temporada ${candidato}`))) candidato += 1;
  return `Temporada ${candidato}`;
}
