/// <reference types="node" />
// Pruebas de la lógica de la pantalla de Inicio. Se corren con `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";

import type { Entrenamiento } from "../entrenamientos/tipos.ts";
import { PRESETS } from "../marcador/presets.ts";
import type { PartidoGuardado } from "../marcador/tipos.ts";
import { actividadReciente, estadoSincronizacion, primerNombre, saludo, validarNombreEquipo } from "./logica.ts";

function partido(id: string, fecha: string, ganado: boolean, pendiente = false): PartidoGuardado {
  return {
    id,
    rival: "Tigres",
    numerosRival: [],
    modo: "escuela",
    reglas: PRESETS.escolar.reglas,
    fecha,
    temporadaId: "t1",
    eventos: [],
    resumen: { setsNuestro: ganado ? 2 : 0, setsRival: ganado ? 0 : 2, marcadores: [], ganado },
    pendiente,
  };
}

function entrenamiento(id: string, registradoEn?: string): Entrenamiento {
  return {
    id,
    fecha: "2026-11-01T18:00:00Z",
    objetivo: "Recepción",
    bloques: { calentamiento: [], principal: [], vueltaCalma: [] },
    registro: registradoEn
      ? { convocadas: ["a", "b", "c"], presentes: ["a", "b"], calificacion: 4, nota: "", registradoEn }
      : undefined,
  };
}

test("saluda según la hora del día", () => {
  assert.equal(saludo(new Date(2026, 10, 5, 7, 0)), "Buenos días");
  assert.equal(saludo(new Date(2026, 10, 5, 11, 59)), "Buenos días");
  assert.equal(saludo(new Date(2026, 10, 5, 12, 0)), "Buenas tardes");
  assert.equal(saludo(new Date(2026, 10, 5, 19, 0)), "Buenas noches");
  assert.equal(saludo(new Date(2026, 10, 5, 2, 0)), "Buenas noches");
});

test("toma el primer nombre", () => {
  assert.equal(primerNombre("Diego Rodríguez Álvarez"), "Diego");
  assert.equal(primerNombre("  Ana  "), "Ana");
  assert.equal(primerNombre(""), "");
});

test("junta resultados y entrenamientos registrados, del más reciente al más viejo", () => {
  const actividad = actividadReciente(
    [partido("p1", "2026-11-01T20:00:00Z", true), partido("p2", "2026-11-04T20:00:00Z", false, true)],
    [entrenamiento("e1", "2026-11-03T21:00:00Z"), entrenamiento("e2")],
    3,
  );
  assert.deepEqual(
    actividad.map((a) => [a.id, a.tipo, a.titulo, a.detalle]),
    [
      ["p2", "pendiente", "Derrota vs Tigres", "0–2 · pendiente de subir"],
      ["e1", "entrenamiento", "Entrenamiento registrado", "Recepción · asistencia 2/3 · 4 de 5"],
      ["p1", "victoria", "Victoria vs Tigres", "2–0"],
    ],
  );
  // Respeta el límite
  assert.equal(actividadReciente([partido("a", "2026-11-01T00:00:00Z", true)], [], 0).length, 0);
});

test("describe el estado de sincronización con texto, no solo con color", () => {
  assert.deepEqual(estadoSincronizacion(0, true, true), { tipo: "alDia", texto: "Sincronizado" });
  assert.deepEqual(estadoSincronizacion(2, true, true), { tipo: "pendiente", texto: "2 partidos pendientes" });
  assert.deepEqual(estadoSincronizacion(1, false, true), { tipo: "pendiente", texto: "1 partido pendiente" });
  assert.deepEqual(estadoSincronizacion(0, false, true), { tipo: "sinConexion", texto: "Sin conexión" });
  // Mientras no pasa el tiempo de espera, todavía se está conectando
  assert.deepEqual(estadoSincronizacion(0, false, false), { tipo: "conectando", texto: "Conectando…" });
});

test("validarNombreEquipo rechaza nombres vacíos o demasiado largos", () => {
  assert.equal(validarNombreEquipo(""), "Escribe el nombre del equipo.");
  assert.equal(validarNombreEquipo("   "), "Escribe el nombre del equipo.");
  assert.equal(validarNombreEquipo("a".repeat(41)), "El nombre puede tener máximo 40 caracteres.");
  assert.equal(validarNombreEquipo("a".repeat(40)), null);
  assert.equal(validarNombreEquipo("  Mecánica  "), null);
});
