/// <reference types="node" />
// Pruebas de los textos de las estadísticas. Se corren con `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";

import { ETIQUETAS_ERROR, ETIQUETAS_PUNTO, desglose, etiquetaJugadora } from "./formato.ts";

test("arma el desglose solo con los tipos que tienen datos", () => {
  assert.equal(desglose({ ataque: 3, saque: 0, bloqueo: 1 }, ETIQUETAS_PUNTO), "Ataque 3 · Bloqueo 1");
  assert.equal(desglose({ saque: 0, recepcion: 2, ataque: 0, otra: 1 }, ETIQUETAS_ERROR), "Recepción 2 · Otra falta 1");
  // En modo escuela no hay tipos: el desglose queda vacío
  assert.equal(desglose({ ataque: 0, saque: 0, bloqueo: 0 }, ETIQUETAS_PUNTO), "");
});

test("arma la etiqueta de una jugadora con o sin número", () => {
  assert.equal(etiquetaJugadora({ nombre: "Ana", numero: 7 }), "#7 Ana");
  assert.equal(etiquetaJugadora({ nombre: "Jugadora", numero: null }), "Jugadora");
});
