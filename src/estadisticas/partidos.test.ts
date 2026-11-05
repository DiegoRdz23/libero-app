/// <reference types="node" />
// Pruebas de la lista de partidos que ve el entrenador. Se corren con `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";

import { PRESETS } from "../marcador/presets.ts";
import type { Partido, PartidoGuardado } from "../marcador/tipos.ts";
import { compararPorFechaDesc, filtrarPorTemporada, unirConPendientes } from "./partidos.ts";

function partido(id: string, fecha: string, temporadaId = "t1"): Partido {
  return {
    id,
    rival: "Tigres",
    numerosRival: [],
    modo: "escuela",
    reglas: PRESETS.escolar.reglas,
    fecha,
    temporadaId,
    eventos: [],
  };
}

const resumenVacio = { setsNuestro: 0, setsRival: 0, marcadores: [], ganado: false };

function guardado(id: string, fecha: string, temporadaId = "t1"): PartidoGuardado {
  return { ...partido(id, fecha, temporadaId), resumen: resumenVacio };
}

test("agrega los pendientes que todavía no llegan a Firestore, marcados y ordenados", () => {
  const subidos = [guardado("a", "2026-11-01T10:00:00Z")];
  const pendientes = [partido("b", "2026-11-03T10:00:00Z"), partido("a", "2026-11-01T10:00:00Z")];
  const lista = unirConPendientes(subidos, pendientes);
  assert.deepEqual(
    lista.map((p) => [p.id, p.pendiente ?? false]),
    [
      ["b", true],
      ["a", false],
    ],
  );
  // El pendiente trae su resumen calculado
  assert.deepEqual(lista[0].resumen, resumenVacio);
});

test("ordena del partido más reciente al más viejo", () => {
  const lista = [guardado("viejo", "2026-10-01T10:00:00Z"), guardado("nuevo", "2026-11-01T10:00:00Z")];
  assert.deepEqual(
    lista.sort(compararPorFechaDesc).map((p) => p.id),
    ["nuevo", "viejo"],
  );
});

test("filtra por temporada", () => {
  const lista = [guardado("a", "2026-11-01T10:00:00Z", "t1"), guardado("b", "2026-11-02T10:00:00Z", "t2")];
  assert.deepEqual(
    filtrarPorTemporada(lista, "t2").map((p) => p.id),
    ["b"],
  );
});
