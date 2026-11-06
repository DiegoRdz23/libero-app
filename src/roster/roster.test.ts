/// <reference types="node" />
// Pruebas de las reglas del roster. Se corren con `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";

import type { Jugadora } from "../types/jugadora.ts";
import { agruparPorRol, combinarRoster, validarJugadora } from "./roster.ts";

function jugadora(id: string, numero: number, extra: Partial<Jugadora> = {}): Jugadora {
  return { id, nombre: `Jugadora ${id}`, numero, rol: "receptora", activa: true, ...extra };
}

const guardado = [jugadora("a", 1), jugadora("b", 7), jugadora("c", 12)];

test("el servidor reemplaza la lista completa", () => {
  const delServidor = [jugadora("b", 7), jugadora("d", 3)];
  assert.deepEqual(combinarRoster(guardado, delServidor, true), [jugadora("d", 3), jugadora("b", 7)]);
});

test("una caché vacía no borra el roster guardado en el teléfono", () => {
  assert.deepEqual(combinarRoster(guardado, [], false), guardado);
});

test("la caché agrega o actualiza jugadoras sin borrar las demás", () => {
  const cambios = [jugadora("b", 8, { nombre: "Ana" }), jugadora("z", 5)];
  assert.deepEqual(combinarRoster(guardado, cambios, false), [
    jugadora("a", 1),
    jugadora("z", 5),
    jugadora("b", 8, { nombre: "Ana" }),
    jugadora("c", 12),
  ]);
});

test("valida nombre, número y repetidos entre activas", () => {
  const base = { nombre: "Ana", numero: 4, rol: "central" as const, activa: true };
  assert.equal(validarJugadora(base, guardado), null);
  assert.equal(validarJugadora({ ...base, nombre: "  " }, guardado), "Escribe el nombre");
  assert.equal(validarJugadora({ ...base, numero: 0 }, guardado), "El número debe ir del 1 al 99");
  assert.equal(validarJugadora({ ...base, numero: 100 }, guardado), "El número debe ir del 1 al 99");
  assert.equal(validarJugadora({ ...base, numero: 2.5 }, guardado), "El número debe ir del 1 al 99");
  assert.equal(validarJugadora({ ...base, numero: 7 }, guardado), "Ya hay una jugadora activa con el número 7");
  // Al editar a la propia jugadora "b" no se cuenta como repetida
  assert.equal(validarJugadora({ ...base, numero: 7 }, guardado, "b"), null);
  // Una inactiva puede repetir número
  assert.equal(validarJugadora({ ...base, numero: 7, activa: false }, guardado), null);
});

test("agrupa el roster por rol y deja a las inactivas al final", () => {
  const roster = [
    jugadora("a", 1, { rol: "colocadora" }),
    jugadora("b", 6, { rol: "libero" }),
    jugadora("c", 7, { rol: "central" }),
    jugadora("d", 9, { rol: "colocadora", activa: false }),
    jugadora("e", 4, { rol: "receptora" }),
  ];
  assert.deepEqual(
    agruparPorRol(roster).map((g) => [g.titulo, g.data.map((j) => j.id)]),
    [
      ["Colocadoras", ["a"]],
      ["Centrales", ["c"]],
      ["Receptoras-atacantes", ["e"]],
      ["Líberos", ["b"]],
      ["Inactivas", ["d"]],
    ],
  );
  // Sin jugadoras no hay grupos
  assert.deepEqual(agruparPorRol([]), []);
});
