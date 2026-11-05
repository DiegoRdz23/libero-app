// Lógica del marcador. Un partido es una lista de eventos y todo su estado (puntos, sets, saque,
// rotación y líbero) se calcula recorriéndolos en orden. Así, "deshacer" es quitar el último evento.
// Son funciones puras: no dependen de React ni de Firebase, y se prueban en logica.test.ts.
import type { Alineacion, EstadoPartido, Evento, Lado, Partido, ReglasPartido, ResumenPartido } from "./tipos";

type Resultado = { ok: true } | { ok: false; motivo: string };

const OK: Resultado = { ok: true };

function rechazo(motivo: string): Resultado {
  return { ok: false, motivo };
}

function contrario(lado: Lado): Lado {
  return lado === "nuestro" ? "rival" : "nuestro";
}

function estadoInicial(): EstadoPartido {
  return {
    numeroSet: 0,
    puntos: { nuestro: 0, rival: 0 },
    setsGanados: { nuestro: 0, rival: 0 },
    marcadoresSets: [],
    saque: null,
    saqueInicialSet: null,
    rotacion: null,
    libero: null,
    tiemposUsados: { nuestro: 0, rival: 0 },
    sustitucionesUsadas: 0,
    esperandoAlineacion: true,
    terminado: false,
    ganador: null,
    avisos: [],
  };
}

// Rotación en sentido horario: la jugadora de la posición 2 pasa a la 1, la de la 1 a la 6, etc.
export function rotar(rotacion: Alineacion): Alineacion {
  return rotacion.map((_, i) => rotacion[(i + 1) % 6]) as Alineacion;
}

// El set decisivo es el último posible: el 5.º en un partido a 3 sets ganados, el 3.º a 2
export function esSetDecisivo(reglas: ReglasPartido, numeroSet: number): boolean {
  return numeroSet === reglas.setsParaGanar * 2 - 1;
}

// Revisa si un evento se puede aplicar sobre un estado ya calculado
function validar(reglas: ReglasPartido, estado: EstadoPartido, evento: Evento): Resultado {
  if (estado.terminado) return rechazo("El partido ya terminó.");

  if (evento.tipo === "inicioSet") {
    if (!estado.esperandoAlineacion) return rechazo("Ya hay un set en curso.");
    const ids = evento.alineacion.filter((id) => id.length > 0);
    if (ids.length !== 6 || new Set(ids).size !== 6) {
      return rechazo("La alineación necesita 6 jugadoras distintas.");
    }
    return OK;
  }

  if (estado.esperandoAlineacion || !estado.rotacion) return rechazo("No hay un set en curso.");
  const rotacion = estado.rotacion;

  switch (evento.tipo) {
    case "punto":
      return OK;

    case "tiempo":
      if (estado.tiemposUsados[evento.lado] >= reglas.tiemposPorSet) {
        return rechazo(`Ya se usaron los ${reglas.tiemposPorSet} tiempos de este set.`);
      }
      return OK;

    case "sustitucion":
      if (estado.sustitucionesUsadas >= reglas.sustitucionesPorSet) {
        return rechazo(`Ya se usaron las ${reglas.sustitucionesPorSet} sustituciones de este set.`);
      }
      if (!rotacion.includes(evento.saleId) || evento.saleId === estado.libero?.liberoId) {
        return rechazo("La jugadora que sale no está en cancha.");
      }
      if (rotacion.includes(evento.entraId) || evento.entraId === estado.libero?.reemplazaId) {
        return rechazo("La jugadora que entra ya está en cancha.");
      }
      return OK;

    case "entraLibero": {
      if (estado.libero) return rechazo("La líbero ya está en cancha.");
      if (rotacion.includes(evento.liberoId)) return rechazo("Esa jugadora ya está en cancha.");
      const posicion = rotacion.indexOf(evento.reemplazaId);
      // Solo puede reemplazar en la fila de atrás: posiciones 5 y 6, o la 1 si no le toca sacar a su equipo
      const atras = posicion === 4 || posicion === 5 || (posicion === 0 && estado.saque === "rival");
      if (!atras) return rechazo("La líbero solo puede entrar por una jugadora de la fila de atrás.");
      return OK;
    }

    case "saleLibero":
      if (!estado.libero) return rechazo("La líbero no está en cancha.");
      return OK;
  }
}

// Si la líbero va a pasar a la red (posición 4) o le toca sacar, regresa la jugadora que reemplazó
function revisarLibero(estado: EstadoPartido): void {
  if (!estado.libero || !estado.rotacion) return;
  const posicion = estado.rotacion.indexOf(estado.libero.liberoId);
  if (posicion === 3 || (posicion === 0 && estado.saque === "nuestro")) {
    estado.rotacion[posicion] = estado.libero.reemplazaId;
    estado.libero = null;
    estado.avisos.push("liberoSaleAutomatico");
  }
}

function aplicarPunto(reglas: ReglasPartido, estado: EstadoPartido, lado: Lado): void {
  estado.puntos[lado] += 1;

  // Si anota el equipo que recibía, gana el saque; si es el equipo propio, además rota
  if (estado.saque !== lado) {
    estado.saque = lado;
    if (lado === "nuestro" && estado.rotacion) {
      estado.rotacion = rotar(estado.rotacion);
    }
  }
  if (lado === "nuestro") revisarLibero(estado);

  const decisivo = esSetDecisivo(reglas, estado.numeroSet);

  // En el set decisivo se cambia de lado cuando el primer equipo llega a 8 puntos
  if (
    decisivo &&
    estado.puntos[lado] === reglas.cambioLadoDecisivo &&
    estado.puntos[contrario(lado)] < reglas.cambioLadoDecisivo
  ) {
    estado.avisos.push("cambioLado");
  }

  const objetivo = decisivo ? reglas.puntosSetDecisivo : reglas.puntosPorSet;
  const diferencia = estado.puntos[lado] - estado.puntos[contrario(lado)];
  if (estado.puntos[lado] >= objetivo && diferencia >= reglas.diferenciaMinima) {
    estado.marcadoresSets.push({ ...estado.puntos });
    estado.setsGanados[lado] += 1;
    estado.esperandoAlineacion = true;
    estado.avisos.push("finSet");

    if (estado.setsGanados[lado] === reglas.setsParaGanar) {
      estado.terminado = true;
      estado.ganador = lado;
      estado.avisos.push("finPartido");
    }
  }
}

// Aplica un evento ya validado y regresa un estado nuevo (no modifica el anterior)
function aplicar(reglas: ReglasPartido, anterior: EstadoPartido, evento: Evento): EstadoPartido {
  const estado: EstadoPartido = {
    ...anterior,
    puntos: { ...anterior.puntos },
    setsGanados: { ...anterior.setsGanados },
    marcadoresSets: [...anterior.marcadoresSets],
    rotacion: anterior.rotacion ? ([...anterior.rotacion] as Alineacion) : null,
    tiemposUsados: { ...anterior.tiemposUsados },
    avisos: [],
  };

  switch (evento.tipo) {
    case "inicioSet":
      estado.numeroSet += 1;
      estado.puntos = { nuestro: 0, rival: 0 };
      estado.saque = evento.saque;
      estado.saqueInicialSet = evento.saque;
      estado.rotacion = [...evento.alineacion] as Alineacion;
      estado.libero = null;
      estado.tiemposUsados = { nuestro: 0, rival: 0 };
      estado.sustitucionesUsadas = 0;
      estado.esperandoAlineacion = false;
      break;

    case "punto":
      aplicarPunto(reglas, estado, evento.lado);
      break;

    case "tiempo":
      estado.tiemposUsados[evento.lado] += 1;
      break;

    case "sustitucion":
      if (estado.rotacion) {
        estado.rotacion[estado.rotacion.indexOf(evento.saleId)] = evento.entraId;
      }
      estado.sustitucionesUsadas += 1;
      break;

    case "entraLibero":
      if (estado.rotacion) {
        estado.rotacion[estado.rotacion.indexOf(evento.reemplazaId)] = evento.liberoId;
      }
      estado.libero = { liberoId: evento.liberoId, reemplazaId: evento.reemplazaId };
      break;

    case "saleLibero":
      if (estado.rotacion && estado.libero) {
        estado.rotacion[estado.rotacion.indexOf(estado.libero.liberoId)] = estado.libero.reemplazaId;
      }
      estado.libero = null;
      break;
  }

  return estado;
}

// Recorre los eventos en orden y regresa el estado final junto con los eventos que sí se aplicaron.
// Los eventos que no se pueden aplicar en su momento (por ejemplo, un punto con el set cerrado) se ignoran.
function recorrer(reglas: ReglasPartido, eventos: Evento[]): { estado: EstadoPartido; aplicados: Evento[] } {
  let estado = estadoInicial();
  const aplicados: Evento[] = [];
  for (const evento of eventos) {
    if (validar(reglas, estado, evento).ok) {
      estado = aplicar(reglas, estado, evento);
      aplicados.push(evento);
    }
  }
  return { estado, aplicados };
}

// Calcula el estado del partido a partir de sus eventos
export function calcularEstado(reglas: ReglasPartido, eventos: Evento[]): EstadoPartido {
  return recorrer(reglas, eventos).estado;
}

// Eventos que sí cuentan para el partido; las estadísticas se calculan solo con estos
export function eventosAplicados(reglas: ReglasPartido, eventos: Evento[]): Evento[] {
  return recorrer(reglas, eventos).aplicados;
}

// Indica si un evento nuevo se puede agregar al final del partido, y si no, por qué
export function puedeAgregar(reglas: ReglasPartido, eventos: Evento[], evento: Evento): Resultado {
  return validar(reglas, calcularEstado(reglas, eventos), evento);
}

// Quién debería sacar al iniciar el siguiente set.
// Regresa null cuando hay que preguntarlo: en el primer set y en el decisivo hay sorteo.
export function saqueInicialSugerido(reglas: ReglasPartido, estado: EstadoPartido): Lado | null {
  if (estado.numeroSet === 0 || !estado.saqueInicialSet) return null;
  if (esSetDecisivo(reglas, estado.numeroSet + 1)) return null;
  return contrario(estado.saqueInicialSet);
}

// Resultado del partido: sets de cada equipo, marcador de cada set y si se ganó
export function resumirPartido(partido: Partido): ResumenPartido {
  const estado = calcularEstado(partido.reglas, partido.eventos);
  return {
    setsNuestro: estado.setsGanados.nuestro,
    setsRival: estado.setsGanados.rival,
    marcadores: estado.marcadoresSets.map((m) => ({ nuestro: m.nuestro, rival: m.rival })),
    ganado: estado.ganador === "nuestro",
  };
}

// Id de la jugadora propia que está sacando, o null si saca el rival
export function jugadoraAlSaque(estado: EstadoPartido): string | null {
  if (estado.saque !== "nuestro" || !estado.rotacion) return null;
  return estado.rotacion[0];
}
