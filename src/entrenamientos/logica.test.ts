/// <reference types="node" />
// Pruebas de la lógica de entrenamientos. Se corren con `npm test`.
// Las fechas se crean con la hora local para que no dependan de la zona horaria de la computadora.
import assert from "node:assert/strict";
import { test } from "node:test";

import { BIBLIOTECA, ejerciciosPorFundamento } from "./biblioteca.ts";
import {
  cambiarDia,
  cambiarHora,
  duplicarEntrenamiento,
  enUnaSemana,
  horarioSugerido,
  duracionTotal,
  entrenamientoVacio,
  etiquetaDia,
  horaCorta,
  proximoEntrenamiento,
  separarEntrenamientos,
  textoAsistencia,
  validarEntrenamiento,
} from "./logica.ts";
import type { Entrenamiento } from "./tipos.ts";

// Miércoles 4 de noviembre de 2026, 10:00 hora local
const ahora = new Date(2026, 10, 4, 10, 0);

function entrenamiento(id: string, fecha: Date, minutos: number[] = [15, 45, 10]): Entrenamiento {
  return {
    id,
    fecha: fecha.toISOString(),
    objetivo: "Recepción",
    bloques: {
      calentamiento: [{ ejercicioId: "pepper", nombre: "Pepper", minutos: minutos[0] }],
      principal: [{ ejercicioId: "recepcion-trios", nombre: "Tríos", minutos: minutos[1] }],
      vueltaCalma: [{ ejercicioId: "calma-estiramientos", nombre: "Estiramientos", minutos: minutos[2] }],
    },
  };
}

test("la biblioteca trae los 16 ejercicios del documento base más 2 de vuelta a la calma, sin ids repetidos", () => {
  assert.equal(BIBLIOTECA.length, 18);
  assert.equal(new Set(BIBLIOTECA.map((e) => e.id)).size, 18);
  assert.equal(BIBLIOTECA.filter((e) => e.fundamento === "vueltaCalma").length, 2);
  for (const e of BIBLIOTECA) {
    assert.ok(e.objetivo && e.descripcion && e.material, `faltan textos en ${e.id}`);
  }
});

test("agrupa la biblioteca por fundamento, con el del bloque primero", () => {
  // Fundamentos en el orden en que aparecen, sin repetir
  const grupos = (lista: typeof BIBLIOTECA) => [...new Set(lista.map((e) => e.fundamento))];
  assert.deepEqual(grupos(ejerciciosPorFundamento(null)), [
    "calentamiento", "saque", "recepcion", "colocacion", "ataque", "bloqueo", "defensa", "juego", "vueltaCalma",
  ]);
  const paraVueltaCalma = ejerciciosPorFundamento("vueltaCalma");
  assert.equal(grupos(paraVueltaCalma)[0], "vueltaCalma");
  assert.equal(paraVueltaCalma.length, BIBLIOTECA.length);
  // Cada fundamento queda junto (no se parte en dos grupos)
  assert.equal(grupos(paraVueltaCalma).length, 9);
});

test("suma la duración de los tres bloques", () => {
  assert.equal(duracionTotal(entrenamiento("a", ahora)), 70);
});

test("etiqueta el día como Hoy, Mañana o la fecha corta", () => {
  assert.equal(etiquetaDia(new Date(2026, 10, 4, 19, 0), ahora), "Hoy");
  assert.equal(etiquetaDia(new Date(2026, 10, 5, 7, 0), ahora), "Mañana");
  assert.equal(etiquetaDia(new Date(2026, 10, 12, 18, 0), ahora), "jue 12 nov");
  // Cambio de mes: el 30 de noviembre a las 23:00, el 1 de diciembre es "Mañana"
  assert.equal(etiquetaDia(new Date(2026, 11, 1, 8, 0), new Date(2026, 10, 30, 23, 0)), "Mañana");
});

test("da la hora en formato de 24 horas", () => {
  assert.equal(horaCorta(new Date(2026, 10, 4, 7, 5)), "07:05");
  assert.equal(horaCorta(new Date(2026, 10, 4, 18, 30)), "18:30");
});

test("el próximo entrenamiento es el más cercano que no ha terminado", () => {
  const lista = [
    entrenamiento("pasado", new Date(2026, 10, 3, 18, 0)),
    entrenamiento("en-curso", new Date(2026, 10, 4, 9, 30)), // termina a las 10:40
    entrenamiento("futuro", new Date(2026, 10, 6, 18, 0)),
  ];
  assert.equal(proximoEntrenamiento(lista, ahora)?.id, "en-curso");
  assert.equal(proximoEntrenamiento(lista.slice(2), new Date(2026, 10, 7, 0, 0)), null);
});

test("separa próximos (del más cercano al más lejano) y pasados (del más reciente al más viejo)", () => {
  const lista = [
    entrenamiento("p1", new Date(2026, 10, 1, 18, 0)),
    entrenamiento("f2", new Date(2026, 10, 9, 18, 0)),
    entrenamiento("p2", new Date(2026, 10, 3, 18, 0)),
    entrenamiento("f1", new Date(2026, 10, 5, 18, 0)),
  ];
  const { proximos, pasados } = separarEntrenamientos(lista, ahora);
  assert.deepEqual(
    proximos.map((e) => e.id),
    ["f1", "f2"],
  );
  assert.deepEqual(
    pasados.map((e) => e.id),
    ["p2", "p1"],
  );
});

test("valida objetivo, ejercicios y minutos", () => {
  assert.equal(validarEntrenamiento(entrenamiento("a", ahora)), null);
  assert.equal(validarEntrenamiento({ ...entrenamiento("a", ahora), objetivo: "  " }), "Escribe el objetivo del entrenamiento.");
  assert.equal(validarEntrenamiento({ ...entrenamientoVacio("v", ahora), objetivo: "Saque" }), "Agrega al menos un ejercicio.");
  assert.equal(
    validarEntrenamiento(entrenamiento("a", ahora, [15, 0, 10])),
    "Los minutos de cada ejercicio deben ir del 1 al 180.",
  );
});

test("duplicar copia el plan con otra fecha y sin el registro", () => {
  const original: Entrenamiento = {
    ...entrenamiento("a", ahora),
    registro: { convocadas: ["x"], presentes: ["x"], calificacion: 4, nota: "", registradoEn: ahora.toISOString() },
  };
  const nuevaFecha = new Date(2026, 10, 11, 10, 0);
  const copia = duplicarEntrenamiento(original, "b", nuevaFecha);
  assert.equal(copia.id, "b");
  assert.equal(copia.fecha, nuevaFecha.toISOString());
  assert.equal(copia.registro, undefined);
  assert.deepEqual(copia.bloques, original.bloques);
  // Es una copia: cambiar la copia no cambia el original
  copia.bloques.principal[0].minutos = 99;
  assert.equal(original.bloques.principal[0].minutos, 45);
});

test("propone mañana a las 18:00 y duplica a la semana siguiente", () => {
  assert.equal(horarioSugerido(ahora).getTime(), new Date(2026, 10, 5, 18, 0).getTime());
  // Cambio de mes: del 28 de noviembre al 5 de diciembre
  assert.equal(enUnaSemana(new Date(2026, 10, 28, 18, 30)).getTime(), new Date(2026, 11, 5, 18, 30).getTime());
});

test("cambia solo el día o solo la hora", () => {
  const base = new Date(2026, 10, 5, 18, 30);
  assert.equal(cambiarDia(base, new Date(2026, 10, 9, 7, 0)).getTime(), new Date(2026, 10, 9, 18, 30).getTime());
  assert.equal(cambiarHora(base, new Date(2026, 0, 1, 7, 15)).getTime(), new Date(2026, 10, 5, 7, 15).getTime());
});

test("muestra la asistencia como presentes sobre convocadas", () => {
  assert.equal(textoAsistencia({ convocadas: ["a", "b", "c"], presentes: ["a", "c"], calificacion: 3, nota: "", registradoEn: "" }), "2/3");
  assert.equal(textoAsistencia(undefined), "Sin registrar");
});
