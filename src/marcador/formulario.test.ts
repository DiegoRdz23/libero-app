/// <reference types="node" />
// Pruebas del formulario de partido nuevo. Se corren con `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";

import { leerNumerosRival, sugerirRivales } from "./formulario.ts";

test("lee los números del rival separados por comas o espacios", () => {
  assert.deepEqual(leerNumerosRival("7, 10 12"), [7, 10, 12]);
  assert.deepEqual(leerNumerosRival("  "), []);
  // Fuera de rango, decimales, texto o repetidos: inválido
  assert.equal(leerNumerosRival("0, 5"), null);
  assert.equal(leerNumerosRival("100"), null);
  assert.equal(leerNumerosRival("4.5"), null);
  assert.equal(leerNumerosRival("7, a"), null);
  assert.equal(leerNumerosRival("7, 7"), null);
});

test("sugiere rivales anteriores que empiezan con lo escrito, sin importar acentos", () => {
  const anteriores = ["Águilas UANL", "Tigres", "Halcones", "Tecos"];
  assert.deepEqual(sugerirRivales(anteriores, ""), anteriores);
  assert.deepEqual(sugerirRivales(anteriores, "t"), ["Tigres", "Tecos"]);
  assert.deepEqual(sugerirRivales(anteriores, "agui"), ["Águilas UANL"]);
  // Si ya se escribió el nombre completo, no hace falta sugerirlo
  assert.deepEqual(sugerirRivales(anteriores, "tigres"), []);
  // Como máximo 5 sugerencias
  assert.equal(sugerirRivales(["a1", "a2", "a3", "a4", "a5", "a6"], "a").length, 5);
});
