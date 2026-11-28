// Tipos del dominio del marcador: reglas, eventos de un partido y el estado que se calcula a partir de ellos.
// Este archivo no importa nada de React ni de Firebase para poder probar la lógica con Node.

export type Lado = "nuestro" | "rival";
export type ModoCaptura = "escuela" | "competencia";
export type TipoPunto = "ataque" | "saque" | "bloqueo";
export type TipoError = "saque" | "recepcion" | "ataque" | "otra";

// De dónde salió un punto:
// - jugadora: lo hizo una jugadora propia
// - errorRival: falla del rival que nos da el punto
// - sinAsignar: punto nuestro sin saber de quién
// - errorNuestro: falla propia que le da el punto al rival
// - meritoRival: punto ganado por el rival (remate, ace, bloqueo)
export type OrigenPunto = "jugadora" | "errorRival" | "sinAsignar" | "errorNuestro" | "meritoRival";

// Ids de las 6 jugadoras en cancha. El índice 0 es la posición 1 (la que saca) y el 5 la posición 6.
export type Alineacion = [string, string, string, string, string, string];

export interface ReglasPartido {
  setsParaGanar: number;
  puntosPorSet: number;
  puntosSetDecisivo: number;
  diferenciaMinima: number;
  cambioLadoDecisivo: number;
  tiemposPorSet: number;
  sustitucionesPorSet: number;
}

// Todo lo que pasa en un partido se guarda como una lista de estos eventos
export type Evento =
  | { tipo: "inicioSet"; alineacion: Alineacion; saque: Lado }
  | {
      tipo: "punto";
      lado: Lado;
      origen: OrigenPunto;
      jugadoraId?: string;
      numeroRival?: number;
      tipoPunto?: TipoPunto;
      tipoError?: TipoError;
    }
  | { tipo: "tiempo"; lado: Lado }
  | { tipo: "sustitucion"; saleId: string; entraId: string }
  | { tipo: "entraLibero"; liberoId: string; reemplazaId: string }
  | { tipo: "saleLibero" };

// Avisos que la pantalla muestra después de un evento
export type Aviso = "cambioLado" | "finSet" | "finPartido" | "liberoSaleAutomatico";

export interface EstadoPartido {
  numeroSet: number; // 0 antes del primer inicioSet
  puntos: Record<Lado, number>; // del set actual
  setsGanados: Record<Lado, number>;
  marcadoresSets: Record<Lado, number>[]; // sets ya terminados, en orden
  saque: Lado | null;
  saqueInicialSet: Lado | null; // quién sacó primero en el set actual
  rotacion: Alineacion | null; // equipo propio; incluye a la líbero si está en cancha
  libero: { liberoId: string; reemplazaId: string } | null;
  tiemposUsados: Record<Lado, number>;
  sustitucionesUsadas: number;
  esperandoAlineacion: boolean; // true antes de cada set
  terminado: boolean;
  ganador: Lado | null;
  avisos: Aviso[]; // solo los que produjo el último evento
}

// Resultado de un partido terminado, que se guarda junto a él para listarlo rápido
export interface ResumenPartido {
  setsNuestro: number;
  setsRival: number;
  marcadores: { nuestro: number; rival: number }[];
  ganado: boolean;
}

// Copia de una jugadora tal como estaba el día del partido. Así, si después se edita el roster,
// las estadísticas de partidos viejos conservan el nombre y el número de ese día.
export interface JugadoraPartido {
  id: string;
  nombre: string;
  numero: number;
  rol: string;
}

export interface Partido {
  id: string;
  rival: string;
  numerosRival: number[];
  modo: ModoCaptura;
  reglas: ReglasPartido;
  fecha: string; // ISO 8601
  temporadaId: string;
  eventos: Evento[];
  // Opcional porque los partidos guardados antes de este cambio no la tienen
  plantilla?: JugadoraPartido[];
  // true si se capturó después desde una hoja (solo el marcador por set): el orden de sus puntos
  // es inventado, así que no se muestra la gráfica de ventaja
  capturadoDeHoja?: boolean;
}

// Partido terminado tal como se lista en la app: con su resumen y, si todavía no se sube
// a Firestore (por falta de señal), marcado como pendiente
export type PartidoGuardado = Partido & { resumen: ResumenPartido; pendiente?: boolean };
