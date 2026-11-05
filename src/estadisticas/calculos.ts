// Estadísticas que se calculan a partir de los eventos de los partidos guardados (secciones 5.3 y 5.4 del diseño):
// - de un partido: marcador por set, puntos y errores por jugadora, y cómo anotó el rival;
// - de una temporada: ganados, perdidos y máximas anotadoras;
// - por rival: partidos jugados contra él y qué números suyos anotaron más.
// Son funciones puras, sin React ni Firebase, y se prueban en calculos.test.ts.
import { calcularEstado, eventosAplicados } from "../marcador/logica.ts";
import type { Evento, Partido, TipoError, TipoPunto } from "../marcador/tipos";

export type ConteoPuntos = Record<TipoPunto, number>;
export type ConteoErrores = Record<TipoError, number>;

export interface EstadisticaJugadora {
  jugadoraId: string;
  nombre: string; // de la plantilla del partido; "Jugadora" si no se conoce
  numero: number | null;
  puntos: number;
  tiposPunto: ConteoPuntos; // solo se llena en modo competencia
  errores: number;
  tiposError: ConteoErrores; // solo se llena en modo competencia
}

export interface EstadisticaNumeroRival {
  numero: number;
  puntos: number;
  tiposPunto: ConteoPuntos;
}

export interface EstadisticasPartido {
  marcadores: { nuestro: number; rival: number }[];
  jugadoras: EstadisticaJugadora[]; // de la que más anotó a la que menos
  nuestros: { total: number; deJugadoras: number; porErrorRival: number; sinAsignar: number };
  rival: { total: number; porMerito: number; porErrorNuestro: number; porNumero: EstadisticaNumeroRival[] };
}

export interface ResumenTemporada {
  jugados: number;
  ganados: number;
  perdidos: number;
  setsGanados: number;
  setsPerdidos: number;
  anotadoras: EstadisticaJugadora[]; // suma de todos los partidos, de la que más anotó a la que menos
}

export interface ResumenRival {
  clave: string; // nombre normalizado, sirve para identificarlo en la navegación
  rival: string; // como se escribió en el partido más reciente
  jugados: number;
  ganados: number;
  perdidos: number;
  ultimaFecha: string;
  numeros: EstadisticaNumeroRival[]; // números del rival que más anotaron
}

// ---------- Utilidades ----------

function puntosEnCero(): ConteoPuntos {
  return { ataque: 0, saque: 0, bloqueo: 0 };
}

function erroresEnCero(): ConteoErrores {
  return { saque: 0, recepcion: 0, ataque: 0, otra: 0 };
}

function jugadoraEnCero(jugadoraId: string): EstadisticaJugadora {
  return { jugadoraId, nombre: "Jugadora", numero: null, puntos: 0, tiposPunto: puntosEnCero(), errores: 0, tiposError: erroresEnCero() };
}

// Más puntos primero; en empate, por número de camiseta (las que no tienen número al final)
function ordenarJugadoras(jugadoras: EstadisticaJugadora[]): EstadisticaJugadora[] {
  return [...jugadoras].sort(
    (a, b) => b.puntos - a.puntos || b.errores - a.errores || (a.numero ?? 999) - (b.numero ?? 999) || a.jugadoraId.localeCompare(b.jugadoraId),
  );
}

function ordenarNumeros(numeros: EstadisticaNumeroRival[]): EstadisticaNumeroRival[] {
  return [...numeros].sort((a, b) => b.puntos - a.puntos || a.numero - b.numero);
}

// Suma un conteo de tipos sobre otro
function sumarConteo<T extends string>(destino: Record<T, number>, origen: Record<T, number>): void {
  for (const clave of Object.keys(origen) as T[]) destino[clave] += origen[clave];
}

// Marcas de acento que quedan separadas al normalizar en NFD (rango Unicode U+0300 a U+036F)
const MARCAS_DE_ACENTO = new RegExp(`[${String.fromCodePoint(0x300)}-${String.fromCodePoint(0x36f)}]`, "g");

// Nombre del rival sin mayúsculas, espacios extra ni acentos, para agrupar "Águilas" con "aguilas"
export function normalizarRival(nombre: string): string {
  return nombre.trim().toLowerCase().normalize("NFD").replace(MARCAS_DE_ACENTO, "");
}

type EventoPunto = Extract<Evento, { tipo: "punto" }>;

// ---------- Partido ----------

export function estadisticasPartido(partido: Partido): EstadisticasPartido {
  const estado = calcularEstado(partido.reglas, partido.eventos);
  const puntos = eventosAplicados(partido.reglas, partido.eventos).filter((e): e is EventoPunto => e.tipo === "punto");

  const porJugadora = new Map<string, EstadisticaJugadora>();
  const porNumero = new Map<number, EstadisticaNumeroRival>();
  const nuestros = { total: 0, deJugadoras: 0, porErrorRival: 0, sinAsignar: 0 };
  const rival = { total: 0, porMerito: 0, porErrorNuestro: 0 };

  function jugadora(id: string): EstadisticaJugadora {
    let registro = porJugadora.get(id);
    if (!registro) {
      registro = jugadoraEnCero(id);
      porJugadora.set(id, registro);
    }
    return registro;
  }

  for (const punto of puntos) {
    if (punto.lado === "nuestro") {
      nuestros.total += 1;
      if (punto.origen === "jugadora" && punto.jugadoraId) {
        nuestros.deJugadoras += 1;
        const j = jugadora(punto.jugadoraId);
        j.puntos += 1;
        if (punto.tipoPunto) j.tiposPunto[punto.tipoPunto] += 1;
      } else if (punto.origen === "errorRival") {
        nuestros.porErrorRival += 1;
      } else {
        nuestros.sinAsignar += 1;
      }
      continue;
    }

    rival.total += 1;
    if (punto.origen === "errorNuestro") {
      rival.porErrorNuestro += 1;
      if (punto.jugadoraId) {
        const j = jugadora(punto.jugadoraId);
        j.errores += 1;
        if (punto.tipoError) j.tiposError[punto.tipoError] += 1;
      }
    } else {
      rival.porMerito += 1;
      if (punto.numeroRival !== undefined) {
        let registro = porNumero.get(punto.numeroRival);
        if (!registro) {
          registro = { numero: punto.numeroRival, puntos: 0, tiposPunto: puntosEnCero() };
          porNumero.set(punto.numeroRival, registro);
        }
        registro.puntos += 1;
        if (punto.tipoPunto) registro.tiposPunto[punto.tipoPunto] += 1;
      }
    }
  }

  // Nombres y números tal como estaban el día del partido
  for (const copia of partido.plantilla ?? []) {
    const registro = porJugadora.get(copia.id);
    if (registro) {
      registro.nombre = copia.nombre;
      registro.numero = copia.numero;
    }
  }

  return {
    marcadores: estado.marcadoresSets.map((m) => ({ nuestro: m.nuestro, rival: m.rival })),
    jugadoras: ordenarJugadoras([...porJugadora.values()]),
    nuestros,
    rival: { ...rival, porNumero: ordenarNumeros([...porNumero.values()]) },
  };
}

// ---------- Temporada ----------

// Del partido más viejo al más reciente, para que los nombres más recientes queden al final
function porFecha(partidos: Partido[]): Partido[] {
  return [...partidos].sort((a, b) => Date.parse(a.fecha) - Date.parse(b.fecha));
}

export function resumirTemporada(partidos: Partido[]): ResumenTemporada {
  const resumen: ResumenTemporada = { jugados: 0, ganados: 0, perdidos: 0, setsGanados: 0, setsPerdidos: 0, anotadoras: [] };
  const acumulado = new Map<string, EstadisticaJugadora>();

  for (const partido of porFecha(partidos)) {
    const estado = calcularEstado(partido.reglas, partido.eventos);
    resumen.jugados += 1;
    if (estado.ganador === "nuestro") resumen.ganados += 1;
    if (estado.ganador === "rival") resumen.perdidos += 1;
    resumen.setsGanados += estado.setsGanados.nuestro;
    resumen.setsPerdidos += estado.setsGanados.rival;

    for (const j of estadisticasPartido(partido).jugadoras) {
      let total = acumulado.get(j.jugadoraId);
      if (!total) {
        total = jugadoraEnCero(j.jugadoraId);
        acumulado.set(j.jugadoraId, total);
      }
      total.puntos += j.puntos;
      total.errores += j.errores;
      sumarConteo(total.tiposPunto, j.tiposPunto);
      sumarConteo(total.tiposError, j.tiposError);
      // Si este partido conoce su nombre, se usa (es el más reciente hasta ahora)
      if (j.numero !== null) {
        total.nombre = j.nombre;
        total.numero = j.numero;
      }
    }
  }

  resumen.anotadoras = ordenarJugadoras([...acumulado.values()]);
  return resumen;
}

// ---------- Rivales ----------

export function resumirRivales(partidos: Partido[]): ResumenRival[] {
  const porRival = new Map<string, ResumenRival & { numerosMapa: Map<number, EstadisticaNumeroRival> }>();

  for (const partido of porFecha(partidos)) {
    const clave = normalizarRival(partido.rival);
    let registro = porRival.get(clave);
    if (!registro) {
      registro = { clave, rival: "", jugados: 0, ganados: 0, perdidos: 0, ultimaFecha: "", numeros: [], numerosMapa: new Map() };
      porRival.set(clave, registro);
    }
    // Como se recorren por fecha, el último en escribirse es el más reciente
    registro.rival = partido.rival.trim();
    registro.ultimaFecha = partido.fecha;

    const estado = calcularEstado(partido.reglas, partido.eventos);
    registro.jugados += 1;
    if (estado.ganador === "nuestro") registro.ganados += 1;
    if (estado.ganador === "rival") registro.perdidos += 1;

    for (const n of estadisticasPartido(partido).rival.porNumero) {
      let total = registro.numerosMapa.get(n.numero);
      if (!total) {
        total = { numero: n.numero, puntos: 0, tiposPunto: puntosEnCero() };
        registro.numerosMapa.set(n.numero, total);
      }
      total.puntos += n.puntos;
      sumarConteo(total.tiposPunto, n.tiposPunto);
    }
  }

  return [...porRival.values()]
    .map(({ numerosMapa, ...resto }) => ({ ...resto, numeros: ordenarNumeros([...numerosMapa.values()]) }))
    .sort((a, b) => Date.parse(b.ultimaFecha) - Date.parse(a.ultimaFecha));
}
