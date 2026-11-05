// Texto corto que describe un evento del partido, por ejemplo "punto de #7 Ana".
// Se usa en el aviso que aparece al tocar "Deshacer", para que el anotador vea qué se borró.
import type { Evento } from "./tipos";

// "etiqueta" convierte el id de una jugadora en algo legible ("#7 Ana")
export function describirEvento(evento: Evento, etiqueta: (id: string) => string, rival: string): string {
  switch (evento.tipo) {
    case "inicioSet":
      return "inicio del set";

    case "punto":
      if (evento.lado === "nuestro") {
        if (evento.origen === "jugadora" && evento.jugadoraId) return `punto de ${etiqueta(evento.jugadoraId)}`;
        if (evento.origen === "errorRival") return `punto nuestro por error de ${rival}`;
        return "punto nuestro";
      }
      if (evento.origen === "errorNuestro") {
        return evento.jugadoraId
          ? `punto de ${rival} por error de ${etiqueta(evento.jugadoraId)}`
          : `punto de ${rival} por error nuestro`;
      }
      return evento.numeroRival ? `punto de ${rival} (#${evento.numeroRival})` : `punto de ${rival}`;

    case "tiempo":
      return evento.lado === "nuestro" ? "tiempo nuestro" : `tiempo de ${rival}`;

    case "sustitucion":
      return `cambio: entra ${etiqueta(evento.entraId)} por ${etiqueta(evento.saleId)}`;

    case "entraLibero":
      return `entrada de la líbero ${etiqueta(evento.liberoId)}`;

    case "saleLibero":
      return "salida de la líbero";
  }
}
