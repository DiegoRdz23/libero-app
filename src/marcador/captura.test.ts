/// <reference types="node" />
// Pruebas de la captura de partidos desde una hoja (marcador por set). Se corren con `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";

import { eventosDesdeMarcador, validarSets } from "./captura.ts";
import { calcularEstado } from "./logica.ts";
import { PRESETS } from "./presets.ts";
import type { Alineacion } from "./tipos.ts";

const A: Alineacion = ["a", "b", "c", "d", "e", "f"];
const oficial = PRESETS.oficial.reglas;
const escolar = PRESETS.escolar.reglas;

// Partido contra FARQ (19/11/2026), a 2 sets ganados con el decisivo a 15
const FARQ = [
  { nuestro: 23, rival: 25 },
  { nuestro: 25, rival: 17 },
  { nuestro: 15, rival: 13 },
];

test("validarSets acepta un partido completo y válido", () => {
  assert.equal(validarSets(escolar, FARQ), null);
  assert.equal(validarSets(escolar, [{ nuestro: 26, rival: 24 }, { nuestro: 25, rival: 27 }, { nuestro: 16, rival: 14 }]), null);
  assert.equal(validarSets(escolar, [{ nuestro: 20, rival: 25 }, { nuestro: 18, rival: 25 }]), null);
});

test("validarSets pide al menos un set", () => {
  assert.equal(validarSets(escolar, []), "Agrega al menos un set.");
});

test("validarSets rechaza marcadores de set imposibles", () => {
  assert.equal(validarSets(escolar, [{ nuestro: 25, rival: 24 }]), "El set 1 no es válido (25-24): se gana con 2 puntos de diferencia.");
  assert.equal(validarSets(escolar, [{ nuestro: 24, rival: 22 }]), "El set 1 no es válido (24-22): se juega a 25 puntos.");
  assert.equal(
    validarSets(escolar, [{ nuestro: 27, rival: 23 }]),
    "El set 1 no es válido (27-23): después de 25 puntos se gana por exactamente 2 de diferencia.",
  );
  assert.equal(validarSets(escolar, [{ nuestro: 20, rival: 20 }]), "El set 1 no es válido (20-20): un set no puede terminar empatado.");
  assert.equal(validarSets(escolar, [{ nuestro: -1, rival: 25 }]), "El set 1 tiene un marcador inválido.");
  assert.equal(validarSets(escolar, [{ nuestro: 2.5, rival: 25 }]), "El set 1 tiene un marcador inválido.");
});

test("validarSets aplica los 15 puntos solo en el set decisivo", () => {
  // En el set 1 se juega a 25
  assert.equal(validarSets(escolar, [{ nuestro: 15, rival: 13 }]), "El set 1 no es válido (15-13): se juega a 25 puntos.");
  // En las reglas oficiales (3 sets ganados) el 3.º set no es decisivo
  assert.equal(validarSets(oficial, FARQ), "El set 3 no es válido (15-13): se juega a 25 puntos.");
});

test("validarSets rechaza partidos sin terminar o con sets de más", () => {
  assert.equal(validarSets(escolar, [{ nuestro: 25, rival: 20 }]), "Faltan sets: nadie llegó a 2 sets ganados.");
  assert.equal(
    validarSets(escolar, [{ nuestro: 25, rival: 20 }, { nuestro: 25, rival: 18 }, { nuestro: 15, rival: 10 }]),
    "El partido ya estaba decidido en el set 2.",
  );
});

test("eventosDesdeMarcador reconstruye el partido con el mismo resultado", () => {
  for (const sets of [FARQ, [{ nuestro: 26, rival: 24 }, { nuestro: 25, rival: 27 }, { nuestro: 16, rival: 14 }]]) {
    const estado = calcularEstado(escolar, eventosDesdeMarcador(A, sets));
    assert.equal(estado.terminado, true);
    assert.deepEqual(estado.marcadoresSets, sets);
    assert.equal(estado.ganador, "nuestro");
  }
});

test("eventosDesdeMarcador marca los puntos como sin asignar o mérito del rival", () => {
  const eventos = eventosDesdeMarcador(A, [{ nuestro: 25, rival: 20 }, { nuestro: 25, rival: 18 }]);
  const inicios = eventos.filter((e) => e.tipo === "inicioSet");
  assert.equal(inicios.length, 2);
  // Saque alternado: nuestro en el set 1, rival en el set 2
  assert.deepEqual(
    inicios.map((e) => e.tipo === "inicioSet" && e.saque),
    ["nuestro", "rival"],
  );
  for (const e of eventos) {
    if (e.tipo !== "punto") continue;
    assert.equal(e.origen, e.lado === "nuestro" ? "sinAsignar" : "meritoRival");
  }
});
