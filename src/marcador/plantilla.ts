// Copia de las jugadoras que participan en un partido (la "plantilla").
// Se guarda junto con el partido para que sus estadísticas no cambien si después se edita el roster.
import type { Evento, JugadoraPartido } from "./tipos";

// Lo mínimo que se necesita del roster para copiar a una jugadora
interface JugadoraRoster extends JugadoraPartido {
  activa: boolean;
}

function copiar(j: JugadoraPartido): JugadoraPartido {
  return { id: j.id, nombre: j.nombre, numero: j.numero, rol: j.rol };
}

// Plantilla inicial: las jugadoras activas del roster al crear el partido
export function crearPlantilla(roster: JugadoraRoster[]): JugadoraPartido[] {
  return roster.filter((j) => j.activa).map(copiar);
}

// Ids de jugadoras propias que menciona un evento
function idsDelEvento(evento: Evento): string[] {
  switch (evento.tipo) {
    case "inicioSet":
      return [...evento.alineacion];
    case "sustitucion":
      return [evento.saleId, evento.entraId];
    case "entraLibero":
      return [evento.liberoId, evento.reemplazaId];
    case "punto":
      return evento.jugadoraId ? [evento.jugadoraId] : [];
    default:
      return [];
  }
}

// Agrega a la plantilla a las jugadoras que aparecen en los eventos y todavía no estaban
// (por ejemplo, alguien que se dio de alta en el roster a mitad del partido).
// Si no hay nada nuevo, regresa el mismo arreglo para evitar escrituras innecesarias.
export function completarPlantilla(
  plantilla: JugadoraPartido[],
  eventos: Evento[],
  roster: JugadoraPartido[],
): JugadoraPartido[] {
  const conocidas = new Set(plantilla.map((j) => j.id));
  const porId = new Map(roster.map((j) => [j.id, j]));
  const nuevas: JugadoraPartido[] = [];

  for (const evento of eventos) {
    for (const id of idsDelEvento(evento)) {
      const jugadora = porId.get(id);
      if (!conocidas.has(id) && jugadora) {
        conocidas.add(id);
        nuevas.push(copiar(jugadora));
      }
    }
  }
  return nuevas.length > 0 ? [...plantilla, ...nuevas] : plantilla;
}
