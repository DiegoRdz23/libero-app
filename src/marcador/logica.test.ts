/// <reference types="node" />
// Pruebas de la lógica del marcador. Se corren con `npm test` (ejecutor de pruebas de Node).
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  calcularEstado,
  esSetDecisivo,
  jugadoraAlSaque,
  puedeAgregar,
  resumirPartido,
  rotar,
  saqueInicialSugerido,
} from "./logica.ts";
import { PRESETS } from "./presets.ts";
import type { Alineacion, Evento, Lado, Partido } from "./tipos.ts";

const A: Alineacion = ["a", "b", "c", "d", "e", "f"];
const oficial = PRESETS.oficial.reglas;
const escolar = PRESETS.escolar.reglas;

// Evento de inicio de set con la alineación A
function inicio(saque: Lado = "nuestro", alineacion: Alineacion = A): Evento {
  return { tipo: "inicioSet", alineacion, saque };
}

// N puntos seguidos para un lado
function puntos(lado: Lado, n: number): Evento[] {
  return Array.from({ length: n }, () => ({
    tipo: "punto" as const,
    lado,
    origen: lado === "nuestro" ? ("sinAsignar" as const) : ("meritoRival" as const),
  }));
}

// Un set completo ganado 25-0 por un lado
function setGanado(lado: Lado): Evento[] {
  return [inicio(), ...puntos(lado, 25)];
}

test("rota en sentido horario", () => {
  assert.deepEqual(rotar(A), ["b", "c", "d", "e", "f", "a"]);
});

test("cierra el set a 25 con 2 de ventaja", () => {
  const eventos = [inicio(), ...puntos("rival", 23), ...puntos("nuestro", 25)];
  const cerrado = calcularEstado(oficial, eventos);
  assert.deepEqual(cerrado.marcadoresSets[0], { nuestro: 25, rival: 23 });
  assert.equal(cerrado.setsGanados.nuestro, 1);
  assert.equal(cerrado.esperandoAlineacion, true);
  assert.ok(cerrado.avisos.includes("finSet"));
});

test("no cierra el set sin 2 de ventaja", () => {
  const empate = [inicio(), ...puntos("nuestro", 24), ...puntos("rival", 24)];
  const en25a24 = calcularEstado(oficial, [...empate, ...puntos("nuestro", 1)]);
  assert.equal(en25a24.esperandoAlineacion, false);
  assert.equal(en25a24.setsGanados.nuestro, 0);

  const en26a24 = calcularEstado(oficial, [...empate, ...puntos("nuestro", 2)]);
  assert.equal(en26a24.esperandoAlineacion, true);
  assert.deepEqual(en26a24.marcadoresSets[0], { nuestro: 26, rival: 24 });
});

test("el set decisivo es a 15", () => {
  assert.equal(esSetDecisivo(oficial, 5), true);
  assert.equal(esSetDecisivo(oficial, 4), false);
  assert.equal(esSetDecisivo(escolar, 3), true);

  const unoAUno = [...setGanado("nuestro"), ...setGanado("rival"), inicio()];
  const en15a13 = calcularEstado(escolar, [...unoAUno, ...puntos("nuestro", 14), ...puntos("rival", 13), ...puntos("nuestro", 1)]);
  assert.equal(en15a13.terminado, true);
  assert.deepEqual(en15a13.marcadoresSets[2], { nuestro: 15, rival: 13 });

  const en15a14 = calcularEstado(escolar, [...unoAUno, ...puntos("nuestro", 14), ...puntos("rival", 14), ...puntos("nuestro", 1)]);
  assert.equal(en15a14.terminado, false);
  assert.equal(en15a14.esperandoAlineacion, false);
});

test("termina el partido", () => {
  const estado = calcularEstado(oficial, [...setGanado("nuestro"), ...setGanado("nuestro"), ...setGanado("nuestro")]);
  assert.equal(estado.terminado, true);
  assert.equal(estado.ganador, "nuestro");
  assert.deepEqual(estado.setsGanados, { nuestro: 3, rival: 0 });
  assert.ok(estado.avisos.includes("finPartido"));
});

test("el receptor que anota gana el saque y rota", () => {
  const recibiendo = calcularEstado(oficial, [inicio("rival"), ...puntos("nuestro", 1)]);
  assert.equal(recibiendo.saque, "nuestro");
  assert.deepEqual(recibiendo.rotacion, ["b", "c", "d", "e", "f", "a"]);
  assert.equal(jugadoraAlSaque(recibiendo), "b");

  const sacando = calcularEstado(oficial, [inicio("nuestro"), ...puntos("nuestro", 1)]);
  assert.equal(sacando.saque, "nuestro");
  assert.deepEqual(sacando.rotacion, A);
  assert.equal(jugadoraAlSaque(sacando), "a");
});

test("un punto rival con saque nuestro solo cambia el saque", () => {
  const estado = calcularEstado(oficial, [inicio("nuestro"), ...puntos("rival", 1)]);
  assert.equal(estado.saque, "rival");
  assert.deepEqual(estado.rotacion, A);
  assert.equal(jugadoraAlSaque(estado), null);
});

test("avisa cambio de lado una vez en el decisivo", () => {
  const dosADos = [...setGanado("nuestro"), ...setGanado("rival"), ...setGanado("nuestro"), ...setGanado("rival"), inicio()];
  const en7 = calcularEstado(oficial, [...dosADos, ...puntos("nuestro", 7)]);
  assert.equal(en7.avisos.includes("cambioLado"), false);

  const en8 = calcularEstado(oficial, [...dosADos, ...puntos("nuestro", 8)]);
  assert.ok(en8.avisos.includes("cambioLado"));

  const en9 = calcularEstado(oficial, [...dosADos, ...puntos("nuestro", 9)]);
  assert.equal(en9.avisos.includes("cambioLado"), false);

  // En un set que no es decisivo no hay aviso
  const noDecisivo = calcularEstado(oficial, [inicio(), ...puntos("nuestro", 8)]);
  assert.equal(noDecisivo.avisos.includes("cambioLado"), false);
});

test("deshacer el punto ganador reabre el set", () => {
  const eventos = [inicio(), ...puntos("rival", 23), ...puntos("nuestro", 25)];
  const deshecho = calcularEstado(oficial, eventos.slice(0, -1));
  assert.deepEqual(deshecho.puntos, { nuestro: 24, rival: 23 });
  assert.equal(deshecho.esperandoAlineacion, false);
  assert.equal(deshecho.setsGanados.nuestro, 0);
  assert.equal(deshecho.marcadoresSets.length, 0);
});

test("ignora puntos fuera de un set en curso", () => {
  const punto = puntos("nuestro", 1)[0];

  // Antes del primer set
  const sinSet = calcularEstado(oficial, [punto]);
  assert.deepEqual(sinSet.puntos, { nuestro: 0, rival: 0 });
  assert.equal(puedeAgregar(oficial, [], punto).ok, false);

  // Con el set ya cerrado, esperando la alineación del siguiente
  const setCerrado = [inicio(), ...puntos("nuestro", 25)];
  const antes = calcularEstado(oficial, setCerrado);
  const despues = calcularEstado(oficial, [...setCerrado, punto]);
  assert.deepEqual(despues.puntos, antes.puntos);
  assert.deepEqual(despues.setsGanados, antes.setsGanados);
  assert.equal(puedeAgregar(oficial, setCerrado, punto).ok, false);

  // Con el partido terminado
  const terminado = [...setGanado("nuestro"), ...setGanado("nuestro"), ...setGanado("nuestro")];
  const fin = calcularEstado(oficial, [...terminado, punto]);
  assert.deepEqual(fin.setsGanados, { nuestro: 3, rival: 0 });
  assert.equal(puedeAgregar(oficial, terminado, punto).ok, false);
});

test("sugiere el saque inicial", () => {
  assert.equal(saqueInicialSugerido(oficial, calcularEstado(oficial, [])), null);

  const set1 = calcularEstado(oficial, [inicio("nuestro"), ...puntos("nuestro", 25)]);
  assert.equal(saqueInicialSugerido(oficial, set1), "rival");

  const unoAUno = calcularEstado(escolar, [...setGanado("nuestro"), ...setGanado("rival")]);
  assert.equal(saqueInicialSugerido(escolar, unoAUno), null);
});

test("limita tiempos y sustituciones", () => {
  const base = [inicio()];
  const tiempo: Evento = { tipo: "tiempo", lado: "nuestro" };
  assert.equal(puedeAgregar(oficial, [...base, tiempo], tiempo).ok, true);
  assert.equal(puedeAgregar(oficial, [...base, tiempo, tiempo], tiempo).ok, false);
  // El rival tiene su propio contador
  assert.equal(puedeAgregar(oficial, [...base, tiempo, tiempo], { tipo: "tiempo", lado: "rival" }).ok, true);

  // Seis cambios de ida y vuelta entre "a" y "g"
  const cambios: Evento[] = [];
  for (let i = 0; i < 6; i++) {
    cambios.push(i % 2 === 0 ? { tipo: "sustitucion", saleId: "a", entraId: "g" } : { tipo: "sustitucion", saleId: "g", entraId: "a" });
  }
  const conSeis = [...base, ...cambios];
  assert.equal(calcularEstado(oficial, conSeis).sustitucionesUsadas, 6);
  assert.equal(puedeAgregar(oficial, conSeis, { tipo: "sustitucion", saleId: "b", entraId: "h" }).ok, false);

  assert.equal(puedeAgregar(oficial, base, { tipo: "sustitucion", saleId: "a", entraId: "b" }).ok, false);
  assert.equal(puedeAgregar(oficial, base, { tipo: "sustitucion", saleId: "z", entraId: "h" }).ok, false);
  assert.equal(puedeAgregar(oficial, base, { tipo: "sustitucion", saleId: "a", entraId: "h" }).ok, true);
});

test("la líbero entra solo atrás y no cuenta como sustitución", () => {
  const base = [inicio("rival")];
  const entra: Evento = { tipo: "entraLibero", liberoId: "L", reemplazaId: "e" };
  assert.equal(puedeAgregar(oficial, base, entra).ok, true);

  const estado = calcularEstado(oficial, [...base, entra]);
  assert.equal(estado.rotacion?.[4], "L");
  assert.deepEqual(estado.libero, { liberoId: "L", reemplazaId: "e" });
  assert.equal(estado.sustitucionesUsadas, 0);

  assert.equal(puedeAgregar(oficial, base, { tipo: "entraLibero", liberoId: "L", reemplazaId: "c" }).ok, false);
  // No puede entrar por la posición 1 si el equipo propio va a sacar
  assert.equal(puedeAgregar(oficial, [inicio("nuestro")], { tipo: "entraLibero", liberoId: "L", reemplazaId: "a" }).ok, false);
  assert.equal(puedeAgregar(oficial, [inicio("rival")], { tipo: "entraLibero", liberoId: "L", reemplazaId: "a" }).ok, true);
});

test("la líbero sale sola antes de pasar adelante", () => {
  const eventos: Evento[] = [inicio("rival"), { tipo: "entraLibero", liberoId: "L", reemplazaId: "e" }, ...puntos("nuestro", 1)];
  const estado = calcularEstado(oficial, eventos);
  assert.equal(estado.rotacion?.[3], "e");
  assert.deepEqual(estado.rotacion, ["b", "c", "d", "e", "f", "a"]);
  assert.equal(estado.libero, null);
  assert.ok(estado.avisos.includes("liberoSaleAutomatico"));

  const deshecho = calcularEstado(oficial, eventos.slice(0, -1));
  assert.equal(deshecho.rotacion?.[4], "L");
});

test("resume sets y marcadores", () => {
  // Un set con el marcador exacto: primero el perdedor llega a su total, luego el ganador
  const set = (nuestro: number, rival: number): Evento[] =>
    nuestro > rival
      ? [inicio(), ...puntos("rival", rival), ...puntos("nuestro", nuestro)]
      : [inicio(), ...puntos("nuestro", nuestro), ...puntos("rival", rival)];

  const partido: Partido = {
    id: "p1",
    rival: "Tigres",
    numerosRival: [],
    modo: "escuela",
    reglas: oficial,
    fecha: "2026-10-22T18:00:00.000Z",
    temporadaId: "t2026",
    eventos: [...set(25, 20), ...set(22, 25), ...set(25, 18), ...set(25, 23)],
  };

  assert.deepEqual(resumirPartido(partido), {
    setsNuestro: 3,
    setsRival: 1,
    marcadores: [
      { nuestro: 25, rival: 20 },
      { nuestro: 22, rival: 25 },
      { nuestro: 25, rival: 18 },
      { nuestro: 25, rival: 23 },
    ],
    ganado: true,
  });
});
