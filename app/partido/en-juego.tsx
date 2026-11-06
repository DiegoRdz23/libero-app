// Pantalla del partido: nuestro equipo arriba a la izquierda, el rival abajo a la derecha, cada uno con su botón.
// Debajo están deshacer, tiempos, sustituciones y la líbero.
import { HojaCaptura } from "@/components/HojaCaptura";
import { HojaOpciones, Opcion } from "@/components/HojaOpciones";
import { InsigniaEstado } from "@/components/InsigniaEstado";
import { Tarjeta } from "@/components/Tarjeta";
import { colores } from "@/constants/colores";
import { ALTURA_TACTIL, espacio, radio } from "@/constants/diseno";
import { usePartido } from "@/context/PartidoContext";
import { useSesion } from "@/context/SesionContext";
import { useJugadoras } from "@/hooks/useJugadoras";
import { describirEvento } from "@/marcador/descripcion";
import { esSetDecisivo, jugadoraAlSaque } from "@/marcador/logica";
import { EstadoPartido, Evento, Lado } from "@/marcador/tipos";
import { Ionicons } from "@expo/vector-icons";
import { Redirect, Stack, router } from "expo-router";
import { useKeepAwake } from "expo-keep-awake";
import { useEffect, useRef, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

// Flujos de las hojas de sustitución y de líbero
type Hoja =
  | { tipo: "saleSustitucion" }
  | { tipo: "entraSustitucion"; saleId: string }
  | { tipo: "eligeLibero" }
  | { tipo: "reemplazaLibero"; liberoId: string }
  | null;

export default function EnJuegoScreen() {
  const { partido, estado } = usePartido();
  if (!partido || !estado) return <Redirect href="/(tabs)/marcador" />;
  if (estado.terminado) return <Redirect href="/partido/resumen" />;
  if (estado.esperandoAlineacion) return <Redirect href="/partido/alineacion" />;
  return <Juego />;
}

function Juego() {
  const { entrenador } = useSesion();
  const { partido, estado, agregar, deshacer, descartar } = usePartido();
  const { jugadoras } = useJugadoras();
  const [capturando, setCapturando] = useState<Lado | null>(null);
  const [hoja, setHoja] = useState<Hoja>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Mientras se juega, la pantalla no se apaga aunque el anotador tarde en tocarla
  useKeepAwake();

  useEffect(() => () => {
    if (temporizador.current) clearTimeout(temporizador.current);
  }, []);

  if (!partido || !estado || !estado.rotacion) return null;
  const reglas = partido.reglas;
  const rotacion = estado.rotacion;

  // Nombres: primero la plantilla guardada con el partido y encima el roster actual.
  // Así siempre hay un nombre aunque el roster todavía no haya cargado.
  const porId = new Map([...(partido.plantilla ?? []), ...jugadoras].map((j) => [j.id, j]));
  const etiqueta = (id: string) => {
    const j = porId.get(id);
    return j ? `#${j.numero} ${j.nombre}` : "Jugadora";
  };

  // Aviso que desaparece solo después de unos segundos, sin bloquear la captura
  function mostrarAviso(texto: string) {
    setAviso(texto);
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setAviso(null), 3500);
  }

  // Muestra los avisos del último evento. El fin de set y de partido no se atienden aquí:
  // la pantalla redirige sola a la alineación o al resumen cuando cambia el estado.
  function atenderAvisos(nuevo: EstadoPartido, anterior: EstadoPartido) {
    if (nuevo.avisos.includes("cambioLado")) mostrarAviso("¡Cambio de lado!");
    if (nuevo.avisos.includes("liberoSaleAutomatico") && anterior.libero) {
      mostrarAviso(`Sale la líbero y regresa ${etiqueta(anterior.libero.reemplazaId)}`);
    }
  }

  async function registrar(evento: Evento) {
    const anterior = estado as EstadoPartido;
    const resultado = await agregar(evento);
    if (!resultado.ok) {
      Alert.alert("No se puede registrar", resultado.motivo);
      return;
    }
    atenderAvisos(resultado.estado, anterior);
  }

  // Deshace el último evento y avisa cuál fue, por si el toque fue accidental
  async function deshacerUltimo() {
    const quitado = await deshacer();
    if (quitado && partido) mostrarAviso(`Se deshizo: ${describirEvento(quitado, etiqueta, partido.rival)}`);
  }

  function terminarSinGuardar() {
    Alert.alert("Terminar sin guardar", "Se borrará este partido y no aparecerá en las estadísticas.", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Terminar",
        style: "destructive",
        onPress: async () => {
          await descartar();
          router.replace("/(tabs)/marcador");
        },
      },
    ]);
  }

  // Opciones de las hojas de sustitución y de líbero
  const liberos = jugadoras.filter((j) => j.activa && j.rol === "libero");
  const enCanchaSinLibero = rotacion.filter((id) => id !== estado.libero?.liberoId);
  const fuera = jugadoras.filter(
    (j) => j.activa && j.rol !== "libero" && !rotacion.includes(j.id) && j.id !== estado.libero?.reemplazaId,
  );
  // La líbero solo entra por la fila de atrás: posiciones 5 y 6, o la 1 si saca el rival
  const indicesAtras = estado.saque === "rival" ? [4, 5, 0] : [4, 5];

  let hojaOpciones: { titulo: string; opciones: Opcion[] } | null = null;
  if (hoja?.tipo === "saleSustitucion") {
    hojaOpciones = { titulo: "¿Quién sale?", opciones: enCanchaSinLibero.map((id) => ({ clave: id, texto: etiqueta(id) })) };
  } else if (hoja?.tipo === "entraSustitucion") {
    hojaOpciones = {
      titulo: `Entra por ${etiqueta(hoja.saleId)}`,
      opciones: fuera.map((j) => ({ clave: j.id, texto: `#${j.numero} ${j.nombre}` })),
    };
  } else if (hoja?.tipo === "eligeLibero") {
    hojaOpciones = { titulo: "¿Qué líbero entra?", opciones: liberos.map((j) => ({ clave: j.id, texto: `#${j.numero} ${j.nombre}` })) };
  } else if (hoja?.tipo === "reemplazaLibero") {
    hojaOpciones = {
      titulo: "¿Por quién entra la líbero?",
      opciones: indicesAtras.map((i) => ({ clave: rotacion[i], texto: `${etiqueta(rotacion[i])} (posición ${i + 1})` })),
    };
  }

  function elegirEnHoja(clave: string) {
    if (!hoja) return;
    switch (hoja.tipo) {
      case "saleSustitucion":
        if (fuera.length === 0) {
          setHoja(null);
          Alert.alert("Sin cambios disponibles", "No hay jugadoras activas en la banca.");
          return;
        }
        setHoja({ tipo: "entraSustitucion", saleId: clave });
        return;
      case "entraSustitucion":
        setHoja(null);
        registrar({ tipo: "sustitucion", saleId: hoja.saleId, entraId: clave });
        return;
      case "eligeLibero":
        setHoja({ tipo: "reemplazaLibero", liberoId: clave });
        return;
      case "reemplazaLibero":
        setHoja(null);
        registrar({ tipo: "entraLibero", liberoId: hoja.liberoId, reemplazaId: clave });
        return;
    }
  }

  function botonLibero() {
    if (estado?.libero) {
      registrar({ tipo: "saleLibero" });
    } else if (liberos.length === 0) {
      Alert.alert("Sin líbero", "No hay una líbero activa en el roster.");
    } else if (liberos.length === 1) {
      setHoja({ tipo: "reemplazaLibero", liberoId: liberos[0].id });
    } else {
      setHoja({ tipo: "eligeLibero" });
    }
  }

  const sacadora = jugadoraAlSaque(estado);
  const decisivo = esSetDecisivo(reglas, estado.numeroSet);

  return (
    <View style={styles.pantalla}>
      <Stack.Screen
        options={{
          title: `Set ${estado.numeroSet}${decisivo ? " (decisivo)" : ""} · Sets ${estado.setsGanados.nuestro} – ${estado.setsGanados.rival}`,
          headerRight: () => (
            <Pressable onPress={terminarSinGuardar} hitSlop={10} accessibilityLabel="Terminar sin guardar">
              <Ionicons name="close-circle-outline" size={24} color={colores.textoSuave} />
            </Pressable>
          ),
        }}
      />

      <ScrollView contentContainerStyle={styles.contenido}>
        {aviso && (
          <View style={styles.aviso}>
            <Text style={styles.avisoTexto}>{aviso}</Text>
          </View>
        )}

        {/* Modo de captura del partido: se elige al crearlo y no cambia, así que se muestra para saber
            si al registrar un punto se pedirá también el tipo (competencia) o solo la jugadora (escuela) */}
        <InsigniaEstado
          texto={partido.modo === "competencia" ? "Modo competencia: jugadora y tipo de punto" : "Modo escuela: solo jugadora"}
          tono="neutral"
          icono={partido.modo === "competencia" ? "stats-chart-outline" : "school-outline"}
        />

        {/* Marcador. Se conserva el acomodo del diseño original (nuestro equipo arriba a la izquierda y el
            rival abajo a la derecha), pero con filas flexibles en lugar de una altura fija y posiciones
            absolutas, para que funcione en teléfonos pequeños y con el texto del sistema agrandado. */}
        <View style={styles.marcador}>
          <View style={[styles.equipo, styles.nuestro]}>
            <Text style={styles.nombreEquipo} numberOfLines={2} maxFontSizeMultiplier={1.3}>
              {estado.saque === "nuestro" ? "● " : ""}
              {entrenador?.nombreEquipo}
            </Text>
            <Text style={[styles.puntos, { color: colores.azulNuestro }]} maxFontSizeMultiplier={1.2}>
              {estado.puntos.nuestro}
            </Text>
            <Pressable
              style={({ pressed }) => [styles.botonPunto, { backgroundColor: colores.azulNuestro }, pressed && styles.presionado]}
              onPress={() => setCapturando("nuestro")}
              accessibilityRole="button"
              accessibilityLabel={`Punto nuestro. Vamos ${estado.puntos.nuestro} a ${estado.puntos.rival}`}
            >
              <Text style={styles.botonPuntoTexto} maxFontSizeMultiplier={1.3}>
                + Punto nuestro
              </Text>
            </Pressable>
          </View>

          <Text style={styles.saque} maxFontSizeMultiplier={1.3}>
            {sacadora ? `Saca ${etiqueta(sacadora)}` : `Saca ${partido.rival}`}
          </Text>

          <View style={[styles.equipo, styles.rival]}>
            <Text style={styles.nombreEquipo} numberOfLines={2} maxFontSizeMultiplier={1.3}>
              {estado.saque === "rival" ? "● " : ""}
              {partido.rival}
            </Text>
            <Text style={[styles.puntos, { color: colores.naranjaRival }]} maxFontSizeMultiplier={1.2}>
              {estado.puntos.rival}
            </Text>
            <Pressable
              style={({ pressed }) => [styles.botonPunto, { backgroundColor: colores.naranjaRival }, pressed && styles.presionado]}
              onPress={() => setCapturando("rival")}
              accessibilityRole="button"
              accessibilityLabel={`Punto de ${partido.rival}. Van ${estado.puntos.rival} a ${estado.puntos.nuestro}`}
            >
              <Text style={styles.botonPuntoTexto} maxFontSizeMultiplier={1.3}>
                + Punto rival
              </Text>
            </Pressable>
          </View>
        </View>

        <Pressable
          style={styles.deshacer}
          onPress={deshacerUltimo}
          disabled={partido.eventos.length === 0}
          accessibilityRole="button"
          accessibilityLabel="Deshacer el último registro"
          accessibilityState={{ disabled: partido.eventos.length === 0 }}
        >
          <Ionicons name="arrow-undo-outline" size={18} color={colores.acento} />
          <Text style={styles.deshacerTexto}>Deshacer</Text>
        </Pressable>

        {/* Acciones secundarias del set: tiempos, sustituciones y líbero */}
        <Tarjeta etiqueta="Acciones del set">
          <View style={styles.acciones}>
            <Accion
              icono="pause-circle-outline"
              texto={`Tiempo nuestro (${estado.tiemposUsados.nuestro}/${reglas.tiemposPorSet})`}
              onPress={() => registrar({ tipo: "tiempo", lado: "nuestro" })}
            />
            <Accion
              icono="pause-circle-outline"
              texto={`Tiempo rival (${estado.tiemposUsados.rival}/${reglas.tiemposPorSet})`}
              onPress={() => registrar({ tipo: "tiempo", lado: "rival" })}
            />
            <Accion
              icono="swap-horizontal-outline"
              texto={`Sustitución (${estado.sustitucionesUsadas}/${reglas.sustitucionesPorSet})`}
              onPress={() => setHoja({ tipo: "saleSustitucion" })}
            />
            <Accion icono="shield-outline" texto={estado.libero ? "Sale líbero" : "Entra líbero"} onPress={botonLibero} />
          </View>
        </Tarjeta>

        <Tarjeta etiqueta="En cancha">
          {rotacion.map((id, i) => {
            const esLibero = id === estado.libero?.liberoId;
            return (
              <Text key={`${id}-${i}`} style={[styles.jugadoraCancha, esLibero && styles.liberoCancha]}>
                {i + 1}. {etiqueta(id)}
                {/* La líbero se marca con texto, no solo con color */}
                {esLibero ? " (líbero)" : ""}
              </Text>
            );
          })}
        </Tarjeta>
      </ScrollView>

      <HojaCaptura
        lado={capturando}
        modo={partido.modo}
        enCancha={rotacion.map((id) => ({ id, etiqueta: etiqueta(id) }))}
        numerosRival={partido.numerosRival}
        onCancelar={() => setCapturando(null)}
        onRegistrar={(evento) => {
          setCapturando(null);
          registrar(evento);
        }}
      />

      <HojaOpciones
        visible={hojaOpciones !== null}
        titulo={hojaOpciones?.titulo ?? ""}
        opciones={hojaOpciones?.opciones ?? []}
        onElegir={elegirEnHoja}
        onCancelar={() => setHoja(null)}
      />
    </View>
  );
}

function Accion({ texto, icono, onPress }: { texto: string; icono: keyof typeof Ionicons.glyphMap; onPress: () => void }) {
  return (
    <Pressable style={({ pressed }) => [styles.accion, pressed && styles.presionado]} onPress={onPress} accessibilityRole="button">
      {/* El texto ya describe la acción y el contador, por ejemplo "Tiempo nuestro (1/2)" */}
      <Ionicons name={icono} size={18} color={colores.acento} />
      <Text style={styles.accionTexto}>{texto}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  contenido: { padding: espacio.lg, gap: espacio.md },
  aviso: { backgroundColor: colores.acento, borderRadius: radio.boton, padding: espacio.md },
  avisoTexto: { color: colores.blanco, fontWeight: "700", textAlign: "center" },
  marcador: {
    backgroundColor: colores.tarjeta,
    borderRadius: radio.tarjeta,
    borderWidth: 1,
    borderColor: colores.borde,
    padding: espacio.md,
    gap: espacio.sm,
  },
  equipo: { width: "58%", minWidth: 150, alignItems: "center", gap: espacio.xs },
  nuestro: { alignSelf: "flex-start" },
  rival: { alignSelf: "flex-end" },
  nombreEquipo: { fontSize: 14, fontWeight: "600", color: colores.texto, textAlign: "center" },
  puntos: { fontSize: 72, fontWeight: "800", lineHeight: 80 },
  botonPunto: {
    alignSelf: "stretch",
    minHeight: ALTURA_TACTIL + 8,
    borderRadius: radio.boton,
    paddingVertical: espacio.md,
    paddingHorizontal: espacio.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  botonPuntoTexto: { color: colores.blanco, fontWeight: "800", fontSize: 16, textAlign: "center" },
  presionado: { opacity: 0.75 },
  saque: { textAlign: "center", color: colores.textoSuave, fontSize: 13 },
  deshacer: { flexDirection: "row", alignSelf: "center", alignItems: "center", gap: 6, minHeight: ALTURA_TACTIL, paddingHorizontal: espacio.lg },
  deshacerTexto: { color: colores.acento, fontWeight: "700", fontSize: 15 },
  acciones: { flexDirection: "row", flexWrap: "wrap", gap: espacio.sm },
  accion: {
    flexBasis: "47%",
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: ALTURA_TACTIL,
    backgroundColor: colores.fondo,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: radio.boton,
    paddingHorizontal: espacio.sm,
  },
  accionTexto: { color: colores.texto, fontWeight: "600", fontSize: 13, flexShrink: 1 },
  jugadoraCancha: { color: colores.texto, fontSize: 14 },
  liberoCancha: { color: colores.azulNuestro, fontWeight: "700" },
});
