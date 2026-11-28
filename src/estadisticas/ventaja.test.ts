/// <reference types="node" />
// Pruebas de la ventaja por set (datos de la gráfica). Se corren con `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";

import { PRESETS } from "../marcador/presets.ts";
import type { Alineacion, Evento, Lado, Partido } from "../marcador/tipos.ts";
import { ventajaPorSet } from "./ventaja.ts";

const A: Alineacion = ["a", "b", "c", "d", "e", "f"];
const escolar = PRESETS.escolar.reglas;

function inicio(): Evento {
  return { tipo: "inicioSet", alineacion: A, saque: "nuestro" };
}

// Convierte una secuencia como "NRRN" en puntos (N = nuestro, R = rival)
function secuencia(texto: string): Evento[] {
  return [...texto].map((letra) => {
    const lado: Lado = letra === "N" ? "nuestro" : "rival";
    return { tipo: "punto" as const, lado, origen: lado === "nuestro" ? ("sinAsignar" as const) : ("meritoRival" as const) };
  });
}

function partido(eventos: Evento[], extra: Partial<Partido> = {}): Partido {
  return {
    id: "p1",
    rival: "FARQ",
    numerosRival: [],
    modo: "escuela",
    reglas: escolar,
    fecha: "2026-11-19T12:00:00.000Z",
    temporadaId: "t1",
    eventos,
    ...extra,
  };
}

test("ventajaPorSet acumula +1 por punto nuestro y -1 por punto del rival", () => {
  assert.deepEqual(ventajaPorSet(partido([inicio(), ...secuencia("NRRNN")])), [[0, 1, 0, -1, 0, 1]]);
});

test("ventajaPorSet reinicia en 0 en cada set", () => {
  const eventos = [inicio(), ...secuencia("N".repeat(25)), inicio(), ...secuencia("RN")];
  const resultado = ventajaPorSet(partido(eventos));
  assert.equal(resultado.length, 2);
  assert.equal(resultado[0][25], 25);
  assert.deepEqual(resultado[1], [0, -1, 0]);
});

test("ventajaPorSet ignora tiempos, sustituciones y puntos que no se aplicaron", () => {
  const eventos: Evento[] = [
    inicio(),
    ...secuencia("N"),
    { tipo: "tiempo", lado: "rival" },
    { tipo: "sustitucion", saleId: "a", entraId: "g" },
    ...secuencia("N".repeat(24)),
    // El set ya terminó 25-0: este punto se ignora porque no hay set en curso
    ...secuencia("R"),
  ];
  const [set1] = ventajaPorSet(partido(eventos));
  assert.equal(set1.length, 26);
  assert.equal(set1[set1.length - 1], 25);
});

test("ventajaPorSet reproduce el set 2 contra FARQ (25-17)", () => {
  const set2 = "NNRNRNNRNNRNNNRRNNRNRRRNNRRNNNNNRNNRRRNNRN";
  const eventos = [inicio(), ...secuencia("NRNRRNRRNRNRRNRRRRNNNNRNRNRRRNNNNRRRNRNRNRNNNNRR"), inicio(), ...secuencia(set2)];
  const resultado = ventajaPorSet(partido(eventos));
  assert.equal(resultado[0][resultado[0].length - 1], -2);
  assert.equal(resultado[1].length, 43);
  assert.equal(resultado[1][42], 8);
});

test("ventajaPorSet no inventa datos para partidos capturados de hoja", () => {
  assert.deepEqual(ventajaPorSet(partido([inicio(), ...secuencia("NRN")], { capturadoDeHoja: true })), []);
});
