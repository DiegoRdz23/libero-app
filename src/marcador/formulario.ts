// Reglas del formulario "Nuevo partido" que no dependen de la pantalla, para poder probarlas con Node.
import { normalizarRival } from "../estadisticas/calculos.ts";

const MAXIMO_SUGERENCIAS = 5;

// Convierte "7, 10 12" en [7, 10, 12]. Un texto vacío da []. Regresa null si algo no es
// un número entero del 1 al 99 o si hay números repetidos.
export function leerNumerosRival(texto: string): number[] | null {
  const partes = texto.split(/[\s,]+/).filter(Boolean);
  const numeros = partes.map(Number);
  const validos = numeros.every((n) => Number.isInteger(n) && n >= 1 && n <= 99);
  if (!validos || new Set(numeros).size !== numeros.length) return null;
  return numeros;
}

// Rivales anteriores cuyo nombre empieza con lo que se lleva escrito (sin importar mayúsculas ni acentos),
// para no escribirlos dos veces (sección 5.4 del diseño). "anteriores" ya viene del más reciente al más viejo.
export function sugerirRivales(anteriores: string[], escrito: string): string[] {
  const buscado = normalizarRival(escrito);
  return anteriores
    .filter((nombre) => {
      const normalizado = normalizarRival(nombre);
      return normalizado.startsWith(buscado) && normalizado !== buscado;
    })
    .slice(0, MAXIMO_SUGERENCIAS);
}
