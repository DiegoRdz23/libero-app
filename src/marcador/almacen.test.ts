/// <reference types="node" />
// Pruebas del guardado local del partido en curso y de los partidos pendientes de subir.
import assert from "node:assert/strict";
import { test } from "node:test";

import { crearAlmacenPartido, type AlmacenClaveValor } from "./almacen.ts";
import { PRESETS } from "./presets.ts";
import type { Evento, Partido } from "./tipos.ts";

// Almacén falso en memoria que imita a AsyncStorage
function almacenEnMemoria(): AlmacenClaveValor & { datos: Map<string, string> } {
  const datos = new Map<string, string>();
  return {
    datos,
    async getItem(k) {
      return datos.has(k) ? (datos.get(k) as string) : null;
    },
    async setItem(k, v) {
      datos.set(k, v);
    },
    async removeItem(k) {
      datos.delete(k);
    },
  };
}

function partido(id: string): Partido {
  const eventos: Evento[] = [{ tipo: "inicioSet", alineacion: ["a", "b", "c", "d", "e", "f"], saque: "nuestro" }];
  for (let i = 0; i < 29; i++) {
    eventos.push({ tipo: "punto", lado: i % 3 === 0 ? "rival" : "nuestro", origen: "jugadora", jugadoraId: "c", tipoPunto: "ataque" });
  }
  return {
    id,
    rival: "Tigres",
    numerosRival: [7, 10],
    modo: "competencia",
    reglas: PRESETS.oficial.reglas,
    fecha: "2026-10-22T18:00:00.000Z",
    temporadaId: "t2026",
    eventos,
  };
}

test("recupera el partido guardado tal cual", async () => {
  const almacen = crearAlmacenPartido(almacenEnMemoria(), "uid1");
  const p = partido("p1");
  assert.equal(p.eventos.length, 30);

  await almacen.guardarEnCurso(p);
  assert.deepEqual(await almacen.cargarEnCurso(), p);

  await almacen.borrarEnCurso();
  assert.equal(await almacen.cargarEnCurso(), null);
});

test("regresa null si lo guardado está dañado", async () => {
  const memoria = almacenEnMemoria();
  memoria.datos.set("voleibol:uid1:partidoEnCurso", "{no es json");
  memoria.datos.set("voleibol:uid1:partidosPendientes", "{tampoco");
  const almacen = crearAlmacenPartido(memoria, "uid1");
  assert.equal(await almacen.cargarEnCurso(), null);
  assert.deepEqual(await almacen.listarPendientes(), []);
});

test("conserva los partidos pendientes hasta confirmarlos", async () => {
  const almacen = crearAlmacenPartido(almacenEnMemoria(), "uid1");
  const p1 = partido("p1");
  const p2 = partido("p2");

  await almacen.agregarPendiente(p1);
  await almacen.agregarPendiente(p2);
  assert.equal((await almacen.listarPendientes()).length, 2);

  await almacen.agregarPendiente(p1);
  assert.equal((await almacen.listarPendientes()).length, 2);

  await almacen.quitarPendiente("p1");
  assert.deepEqual((await almacen.listarPendientes()).map((p) => p.id), ["p2"]);
});

test("separa los datos de cada entrenador en el mismo teléfono", async () => {
  const memoria = almacenEnMemoria();
  const deAna = crearAlmacenPartido(memoria, "uidAna");
  const deLuis = crearAlmacenPartido(memoria, "uidLuis");

  await deAna.guardarEnCurso(partido("p1"));
  await deAna.agregarPendiente(partido("p2"));

  assert.equal(await deLuis.cargarEnCurso(), null);
  assert.deepEqual(await deLuis.listarPendientes(), []);
  assert.equal((await deAna.cargarEnCurso())?.id, "p1");
});
