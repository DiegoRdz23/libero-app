/// <reference types="node" />
// Pruebas de las estadísticas de partido, temporada y rivales. Se corren con `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";

import { PRESETS } from "../marcador/presets.ts";
import type { Alineacion, Evento, Lado, Partido } from "../marcador/tipos.ts";
import { estadisticasPartido, resumirRivales, resumirTemporada } from "./calculos.ts";

const A: Alineacion = ["a", "b", "c", "d", "e", "f"];
const inicio: Evento = { tipo: "inicioSet", alineacion: A, saque: "nuestro" };

function partido(eventos: Evento[], extra: Partial<Partido> = {}): Partido {
  return {
    id: "p1",
    rival: "Tigres",
    numerosRival: [10, 12],
    modo: "competencia",
    reglas: PRESETS.escolar.reglas,
    fecha: "2026-11-01T18:00:00.000Z",
    temporadaId: "t1",
    eventos,
    ...extra,
  };
}

// Un set ganado 25-0 por un lado; los puntos nuestros los hace la jugadora indicada
function setGanado(lado: Lado, jugadoraId = "a"): Evento[] {
  const punto: Evento =
    lado === "nuestro"
      ? { tipo: "punto", lado, origen: "jugadora", jugadoraId, tipoPunto: "ataque" }
      : { tipo: "punto", lado, origen: "meritoRival", numeroRival: 10, tipoPunto: "ataque" };
  return [inicio, ...Array.from({ length: 25 }, () => punto)];
}

const eventosMixtos: Evento[] = [
  inicio,
  { tipo: "punto", lado: "nuestro", origen: "jugadora", jugadoraId: "a", tipoPunto: "ataque" },
  { tipo: "punto", lado: "nuestro", origen: "jugadora", jugadoraId: "a", tipoPunto: "saque" },
  { tipo: "punto", lado: "nuestro", origen: "jugadora", jugadoraId: "b", tipoPunto: "bloqueo" },
  { tipo: "punto", lado: "nuestro", origen: "errorRival" },
  { tipo: "punto", lado: "nuestro", origen: "sinAsignar" },
  { tipo: "punto", lado: "rival", origen: "errorNuestro", jugadoraId: "c", tipoError: "recepcion" },
  { tipo: "punto", lado: "rival", origen: "errorNuestro", tipoError: "saque" },
  { tipo: "punto", lado: "rival", origen: "meritoRival", numeroRival: 10, tipoPunto: "ataque" },
  { tipo: "punto", lado: "rival", origen: "meritoRival" },
];

test("cuenta puntos y errores por jugadora con su tipo", () => {
  const e = estadisticasPartido(partido(eventosMixtos));
  assert.deepEqual(
    e.jugadoras.map((j) => [j.jugadoraId, j.puntos, j.errores]),
    [
      ["a", 2, 0],
      ["b", 1, 0],
      ["c", 0, 1],
    ],
  );
  assert.deepEqual(e.jugadoras[0].tiposPunto, { ataque: 1, saque: 1, bloqueo: 0 });
  assert.deepEqual(e.jugadoras[1].tiposPunto, { ataque: 0, saque: 0, bloqueo: 1 });
  assert.deepEqual(e.jugadoras[2].tiposError, { saque: 0, recepcion: 1, ataque: 0, otra: 0 });
});

test("separa los puntos nuestros y los del rival por origen", () => {
  const e = estadisticasPartido(partido(eventosMixtos));
  assert.deepEqual(e.nuestros, { total: 5, deJugadoras: 3, porErrorRival: 1, sinAsignar: 1 });
  assert.deepEqual(e.rival.total, 4);
  assert.deepEqual(e.rival.porMerito, 2);
  assert.deepEqual(e.rival.porErrorNuestro, 2);
  assert.deepEqual(e.rival.porNumero, [{ numero: 10, puntos: 1, tiposPunto: { ataque: 1, saque: 0, bloqueo: 0 } }]);
});

test("solo cuenta los eventos que el marcador aplicó", () => {
  const punto: Evento = { tipo: "punto", lado: "nuestro", origen: "jugadora", jugadoraId: "a" };
  // Un punto antes de iniciar el set y otro después de terminar el partido no cuentan
  const eventos = [punto, ...setGanado("nuestro"), ...setGanado("nuestro"), punto];
  const e = estadisticasPartido(partido(eventos));
  assert.equal(e.jugadoras[0].puntos, 50);
  assert.deepEqual(e.marcadores, [
    { nuestro: 25, rival: 0 },
    { nuestro: 25, rival: 0 },
  ]);
});

test("toma nombre y número de la plantilla del partido", () => {
  const p = partido(eventosMixtos, { plantilla: [{ id: "a", nombre: "Ana", numero: 7, rol: "opuesta" }] });
  const [a, b] = estadisticasPartido(p).jugadoras;
  assert.equal(a.nombre, "Ana");
  assert.equal(a.numero, 7);
  // Sin datos en la plantilla se muestra un nombre genérico
  assert.equal(b.nombre, "Jugadora");
  assert.equal(b.numero, null);
});

test("resume la temporada: resultados y máximas anotadoras", () => {
  const ganado = partido([...setGanado("nuestro", "a"), ...setGanado("nuestro", "b")], {
    id: "p1",
    plantilla: [{ id: "a", nombre: "Ana", numero: 7, rol: "opuesta" }],
  });
  const perdido = partido([...setGanado("rival"), ...setGanado("rival")], {
    id: "p2",
    fecha: "2026-11-03T18:00:00.000Z",
  });
  const r = resumirTemporada([ganado, perdido]);
  assert.equal(r.jugados, 2);
  assert.equal(r.ganados, 1);
  assert.equal(r.perdidos, 1);
  assert.equal(r.setsGanados, 2);
  assert.equal(r.setsPerdidos, 2);
  assert.deepEqual(
    r.anotadoras.map((j) => [j.jugadoraId, j.puntos, j.nombre]),
    [
      ["a", 25, "Ana"],
      ["b", 25, "Jugadora"],
    ],
  );
});

test("agrupa rivales sin importar mayúsculas, espacios ni acentos", () => {
  const partidos = [
    partido(setGanado("rival").concat(setGanado("rival")), { id: "1", rival: "Tigres", fecha: "2026-10-01T00:00:00Z" }),
    partido(setGanado("nuestro").concat(setGanado("nuestro")), { id: "2", rival: " tigres ", fecha: "2026-10-20T00:00:00Z" }),
    partido(setGanado("nuestro").concat(setGanado("nuestro")), { id: "3", rival: "Águilas", fecha: "2026-10-10T00:00:00Z" }),
    partido(setGanado("nuestro").concat(setGanado("nuestro")), { id: "4", rival: "aguilas", fecha: "2026-10-05T00:00:00Z" }),
  ];
  const rivales = resumirRivales(partidos);
  // Del más reciente al más viejo, con el nombre tal como se escribió la última vez
  assert.deepEqual(
    rivales.map((r) => [r.rival, r.jugados, r.ganados, r.perdidos]),
    [
      ["tigres", 2, 1, 1],
      ["Águilas", 2, 2, 0],
    ],
  );
  // El #10 de Tigres anotó los 50 puntos del partido que perdimos
  assert.deepEqual(rivales[0].numeros[0], { numero: 10, puntos: 50, tiposPunto: { ataque: 50, saque: 0, bloqueo: 0 } });
});
