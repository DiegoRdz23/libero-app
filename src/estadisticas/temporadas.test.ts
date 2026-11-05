/// <reference types="node" />
// Pruebas de las reglas de temporadas. Se corren con `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";

import { nombreSugerido, validarNombreTemporada } from "./temporadas.ts";

const existentes = [
  { id: "a", nombre: "Temporada 2026" },
  { id: "b", nombre: "Torneo de primavera" },
];

test("valida que el nombre no esté vacío ni repetido", () => {
  assert.equal(validarNombreTemporada("Temporada 2027", existentes), null);
  assert.equal(validarNombreTemporada("   ", existentes), "Escribe el nombre de la temporada.");
  // Sin importar mayúsculas, espacios ni acentos
  assert.equal(validarNombreTemporada(" temporada 2026 ", existentes), "Ya existe una temporada con ese nombre.");
  assert.equal(validarNombreTemporada("Torneo de Primavéra", existentes), "Ya existe una temporada con ese nombre.");
});

test("sugiere la temporada del año siguiente que todavía no exista", () => {
  assert.equal(nombreSugerido([], 2026), "Temporada 2026");
  assert.equal(nombreSugerido(existentes, 2026), "Temporada 2027");
  assert.equal(nombreSugerido([...existentes, { id: "c", nombre: "Temporada 2027" }], 2026), "Temporada 2028");
});
