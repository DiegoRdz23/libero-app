/// <reference types="node" />
// Pruebas del texto que describe un evento (se usa en el aviso de "Deshacer"). Se corren con `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";

import { describirEvento } from "./descripcion.ts";

const etiqueta = (id: string) => `#${id === "a" ? 7 : 4} ${id === "a" ? "Ana" : "Bety"}`;
const describir = (evento: Parameters<typeof describirEvento>[0]) => describirEvento(evento, etiqueta, "Tigres");

test("describe los puntos de cada lado", () => {
  assert.equal(describir({ tipo: "punto", lado: "nuestro", origen: "jugadora", jugadoraId: "a" }), "punto de #7 Ana");
  assert.equal(describir({ tipo: "punto", lado: "nuestro", origen: "errorRival" }), "punto nuestro por error de Tigres");
  assert.equal(describir({ tipo: "punto", lado: "nuestro", origen: "sinAsignar" }), "punto nuestro");
  assert.equal(
    describir({ tipo: "punto", lado: "rival", origen: "errorNuestro", jugadoraId: "b" }),
    "punto de Tigres por error de #4 Bety",
  );
  assert.equal(describir({ tipo: "punto", lado: "rival", origen: "errorNuestro" }), "punto de Tigres por error nuestro");
  assert.equal(describir({ tipo: "punto", lado: "rival", origen: "meritoRival", numeroRival: 10 }), "punto de Tigres (#10)");
  assert.equal(describir({ tipo: "punto", lado: "rival", origen: "meritoRival" }), "punto de Tigres");
});

test("describe tiempos, cambios, líbero e inicio de set", () => {
  assert.equal(describir({ tipo: "tiempo", lado: "nuestro" }), "tiempo nuestro");
  assert.equal(describir({ tipo: "tiempo", lado: "rival" }), "tiempo de Tigres");
  assert.equal(describir({ tipo: "sustitucion", saleId: "b", entraId: "a" }), "cambio: entra #7 Ana por #4 Bety");
  assert.equal(describir({ tipo: "entraLibero", liberoId: "a", reemplazaId: "b" }), "entrada de la líbero #7 Ana");
  assert.equal(describir({ tipo: "saleLibero" }), "salida de la líbero");
  assert.equal(
    describir({ tipo: "inicioSet", alineacion: ["a", "b", "c", "d", "e", "f"], saque: "nuestro" }),
    "inicio del set",
  );
});
