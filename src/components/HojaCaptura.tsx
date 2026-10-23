// Flujo para registrar un punto después de tocar el botón azul o el rojo (sección 5.2.3 del diseño).
// Azul: quién anotó → (competencia) tipo de punto.
// Rojo: error nuestro o mérito del rival → quién → (competencia) tipo.
// Ningún flujo pide más de 3 toques después del botón de color.
import { HojaOpciones, Opcion } from "@/components/HojaOpciones";
import { Evento, Lado, ModoCaptura, TipoError, TipoPunto } from "@/marcador/tipos";
import { useState } from "react";

type EventoPunto = Extract<Evento, { tipo: "punto" }>;

interface HojaCapturaProps {
  lado: Lado | null; // null = cerrada
  modo: ModoCaptura;
  enCancha: { id: string; etiqueta: string }[]; // jugadoras propias en cancha, en orden
  numerosRival: number[];
  onRegistrar: (evento: EventoPunto) => void;
  onCancelar: () => void;
}

// Pasos posibles del flujo
type Paso = "quien" | "tipoPunto" | "como" | "quienError" | "tipoError" | "numeroRival" | "tipoPuntoRival";

const TIPOS_PUNTO: Opcion[] = [
  { clave: "ataque", texto: "Ataque" },
  { clave: "saque", texto: "Saque directo" },
  { clave: "bloqueo", texto: "Bloqueo" },
];

const TIPOS_ERROR: Opcion[] = [
  { clave: "saque", texto: "Saque" },
  { clave: "recepcion", texto: "Recepción" },
  { clave: "ataque", texto: "Ataque" },
  { clave: "otra", texto: "Otra falta (red, invasión…)" },
];

const SIN_ASIGNAR = "__sinAsignar";
const ERROR_RIVAL = "__errorRival";

export function HojaCaptura(props: HojaCapturaProps) {
  // La "key" reinicia el flujo cada vez que se abre la hoja
  if (!props.lado) return null;
  return <Flujo key={props.lado} {...props} lado={props.lado} />;
}

function Flujo({ lado, modo, enCancha, numerosRival, onRegistrar, onCancelar }: HojaCapturaProps & { lado: Lado }) {
  const [paso, setPaso] = useState<Paso>(lado === "nuestro" ? "quien" : "como");
  // Lo elegido en el paso anterior (jugadora o número del rival)
  const [jugadoraId, setJugadoraId] = useState<string | undefined>();
  const [numeroRival, setNumeroRival] = useState<number | undefined>();

  const competencia = modo === "competencia";
  const jugadoras: Opcion[] = enCancha.map((j) => ({ clave: j.id, texto: j.etiqueta }));

  function elegir(clave: string) {
    switch (paso) {
      // Botón azul
      case "quien":
        if (clave === ERROR_RIVAL) return onRegistrar({ tipo: "punto", lado: "nuestro", origen: "errorRival" });
        if (clave === SIN_ASIGNAR) return onRegistrar({ tipo: "punto", lado: "nuestro", origen: "sinAsignar" });
        if (!competencia) return onRegistrar({ tipo: "punto", lado: "nuestro", origen: "jugadora", jugadoraId: clave });
        setJugadoraId(clave);
        return setPaso("tipoPunto");

      case "tipoPunto":
        return onRegistrar({ tipo: "punto", lado: "nuestro", origen: "jugadora", jugadoraId, tipoPunto: clave as TipoPunto });

      // Botón rojo
      case "como":
        if (clave === "errorNuestro") return setPaso("quienError");
        if (numerosRival.length > 0) return setPaso("numeroRival");
        if (competencia) return setPaso("tipoPuntoRival");
        return onRegistrar({ tipo: "punto", lado: "rival", origen: "meritoRival" });

      case "quienError": {
        const id = clave === SIN_ASIGNAR ? undefined : clave;
        if (!competencia) return onRegistrar({ tipo: "punto", lado: "rival", origen: "errorNuestro", jugadoraId: id });
        setJugadoraId(id);
        return setPaso("tipoError");
      }

      case "tipoError":
        return onRegistrar({ tipo: "punto", lado: "rival", origen: "errorNuestro", jugadoraId, tipoError: clave as TipoError });

      case "numeroRival": {
        const numero = clave === SIN_ASIGNAR ? undefined : Number(clave);
        if (!competencia) return onRegistrar({ tipo: "punto", lado: "rival", origen: "meritoRival", numeroRival: numero });
        setNumeroRival(numero);
        return setPaso("tipoPuntoRival");
      }

      case "tipoPuntoRival":
        return onRegistrar({ tipo: "punto", lado: "rival", origen: "meritoRival", numeroRival, tipoPunto: clave as TipoPunto });
    }
  }

  const pasos: Record<Paso, { titulo: string; opciones: Opcion[] }> = {
    quien: {
      titulo: "¿Quién hizo el punto?",
      opciones: [
        ...jugadoras,
        { clave: ERROR_RIVAL, texto: "Error del rival", destacada: true },
        { clave: SIN_ASIGNAR, texto: "Sin asignar", destacada: true },
      ],
    },
    tipoPunto: { titulo: "¿Cómo fue el punto?", opciones: TIPOS_PUNTO },
    como: {
      titulo: "¿Cómo fue el punto del rival?",
      opciones: [
        { clave: "errorNuestro", texto: "Error nuestro" },
        { clave: "meritoRival", texto: "Mérito del rival" },
      ],
    },
    quienError: {
      titulo: "¿Quién se equivocó?",
      opciones: [...jugadoras, { clave: SIN_ASIGNAR, texto: "Sin asignar", destacada: true }],
    },
    tipoError: { titulo: "¿Qué tipo de error?", opciones: TIPOS_ERROR },
    numeroRival: {
      titulo: "¿Qué número del rival anotó?",
      opciones: [
        ...numerosRival.map((n) => ({ clave: String(n), texto: `#${n}` })),
        { clave: SIN_ASIGNAR, texto: "Sin número", destacada: true },
      ],
    },
    tipoPuntoRival: { titulo: "¿Cómo anotó el rival?", opciones: TIPOS_PUNTO },
  };

  return <HojaOpciones visible titulo={pasos[paso].titulo} opciones={pasos[paso].opciones} onElegir={elegir} onCancelar={onCancelar} />;
}
