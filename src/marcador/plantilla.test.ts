/// <reference types="node" />
// Pruebas de la copia de jugadoras que se guarda con cada partido. Se corren con `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";

import { completarPlantilla, crearPlantilla } from "./plantilla.ts";
import type { Evento, JugadoraPartido } from "./tipos.ts";

// Roster de ejemplo, con los campos extra que trae el roster real (activa)
const roster = ["a", "b", "c", "d", "e", "f", "g", "L"].map((id, i) => ({
  id,
  nombre: `Jugadora ${id}`,
  numero: i + 1,
  rol: id === "L" ? "libero" : "receptora",
  activa: id !== "g",
}));

function copia(id: string): JugadoraPartido {
  const j = roster.find((r) => r.id === id)!;
  return { id: j.id, nombre: j.nombre, numero: j.numero, rol: j.rol };
}

test("crea la plantilla con las jugadoras activas y solo los datos necesarios", () => {
  const plantilla = crearPlantilla(roster);
  assert.equal(plantilla.length, 7);
  assert.deepEqual(plantilla[0], copia("a"));
  assert.equal(plantilla.some((j) => j.id === "g"), false);
});

test("agrega a la plantilla a quien aparece en un evento y aún no estaba", () => {
  const plantilla = [copia("a"), copia("b")];
  const eventos: Evento[] = [{ tipo: "sustitucion", saleId: "a", entraId: "g" }];
  assert.deepEqual(completarPlantilla(plantilla, eventos, roster), [copia("a"), copia("b"), copia("g")]);
});

test("no duplica ni cambia a quien ya está en la plantilla", () => {
  const plantilla: JugadoraPartido[] = [{ ...copia("a"), nombre: "Nombre del día del partido" }];
  const eventos: Evento[] = [{ tipo: "punto", lado: "nuestro", origen: "jugadora", jugadoraId: "a" }];
  const resultado = completarPlantilla(plantilla, eventos, roster);
  // Si no hay cambios regresa el mismo arreglo
  assert.equal(resultado, plantilla);
});

test("revisa alineaciones, líbero y errores", () => {
  const eventos: Evento[] = [
    { tipo: "inicioSet", alineacion: ["a", "b", "c", "d", "e", "f"], saque: "nuestro" },
    { tipo: "entraLibero", liberoId: "L", reemplazaId: "e" },
    { tipo: "punto", lado: "rival", origen: "errorNuestro", jugadoraId: "L" },
  ];
  const ids = completarPlantilla([], eventos, roster).map((j) => j.id);
  assert.deepEqual(ids, ["a", "b", "c", "d", "e", "f", "L"]);
});

test("ignora ids que no están en el roster", () => {
  const eventos: Evento[] = [{ tipo: "punto", lado: "nuestro", origen: "jugadora", jugadoraId: "fantasma" }];
  assert.deepEqual(completarPlantilla([], eventos, roster), []);
});
