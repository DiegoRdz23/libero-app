// Capturar un partido ya jugado desde su hoja de anotación: fecha, rival, reglas, jugadores y el
// marcador de cada set. Se guarda como cualquier partido terminado (pendiente en el teléfono y luego
// en Firestore), marcado como "capturado de hoja" porque el orden de los puntos no es real.
import { Boton } from "@/components/Boton";
import { Campo } from "@/components/Campo";
import { Chips } from "@/components/Chips";
import { Tarjeta } from "@/components/Tarjeta";
import { db } from "@/config/firebase";
import { colores } from "@/constants/colores";
import { espacio, radio } from "@/constants/diseno";
import { useSesion } from "@/context/SesionContext";
import { resumirRivales } from "@/estadisticas/calculos";
import { useJugadoras } from "@/hooks/useJugadoras";
import { usePartidos } from "@/hooks/usePartidos";
import { eventosDesdeMarcador, MarcadorSet, validarSets } from "@/marcador/captura";
import { sugerirRivales } from "@/marcador/formulario";
import { crearPlantilla } from "@/marcador/plantilla";
import { IdPreset, PRESETS } from "@/marcador/presets";
import { Alineacion, Partido } from "@/marcador/tipos";
import { almacenDe } from "@/services/almacenLocal";
import { sincronizarPendientes } from "@/services/partidos";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { router } from "expo-router";
import { collection, doc } from "firebase/firestore";
import { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

// Mínimo de jugadores para armar una alineación
const MINIMO_JUGADORES = 6;

// Marcador de un set tal como se escribe en los campos (texto)
type FilaSet = { nuestro: string; rival: string };

const formatoFecha = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

// Convierte el texto de un campo en número; si no es un entero positivo regresa NaN,
// y validarSets lo reporta como marcador inválido
function leerPuntos(texto: string): number {
  return /^\d+$/.test(texto.trim()) ? Number(texto.trim()) : NaN;
}

// Mediodía del día elegido: así el partido no cambia de día por la zona horaria
function mediodia(fecha: Date): Date {
  const copia = new Date(fecha);
  copia.setHours(12, 0, 0, 0);
  return copia;
}

// Último momento de hoy: límite del selector, para no capturar partidos futuros.
// (Si fuera "ahora", antes del mediodía la fecha inicial quedaría fuera del límite.)
function finDeHoy(): Date {
  const hoy = new Date();
  hoy.setHours(23, 59, 59, 999);
  return hoy;
}

export default function CapturarPartidoScreen() {
  const { entrenador } = useSesion();
  const { jugadoras } = useJugadoras();
  const { partidos } = usePartidos();
  const activos = jugadoras.filter((j) => j.activa);

  const [fecha, setFecha] = useState(() => mediodia(new Date()));
  const [mostrarSelector, setMostrarSelector] = useState(false);
  const [rival, setRival] = useState("");
  // La única hoja conocida (FIME vs FARQ) fue a 2 sets ganados con el decisivo a 15
  const [preset, setPreset] = useState<IdPreset>("escolar");
  // Ids de los jugadores que NO participaron; al inicio participan todos los activos
  const [excluidos, setExcluidos] = useState<Set<string>>(new Set());
  const [filas, setFilas] = useState<FilaSet[]>([
    { nuestro: "", rival: "" },
    { nuestro: "", rival: "" },
  ]);
  const [error, setError] = useState<string | null>(null);

  const elegidos = activos.filter((j) => !excluidos.has(j.id));
  const sugerencias = sugerirRivales(
    resumirRivales(partidos).map((r) => r.rival),
    rival,
  );

  function alternarJugador(id: string) {
    const nuevo = new Set(excluidos);
    if (nuevo.has(id)) nuevo.delete(id);
    else nuevo.add(id);
    setExcluidos(nuevo);
  }

  function cambiarFila(indice: number, lado: keyof FilaSet, valor: string) {
    setFilas(filas.map((fila, i) => (i === indice ? { ...fila, [lado]: valor } : fila)));
  }

  // En Android el selector es un diálogo: avisa si se confirmó ("set") o se canceló
  function alElegirFecha(evento: DateTimePickerEvent, valor?: Date) {
    setMostrarSelector(false);
    if (evento.type === "set" && valor) setFecha(mediodia(valor));
  }

  async function guardar() {
    if (!entrenador) return;
    setError(null);
    if (!rival.trim()) {
      setError("Escribe el nombre del rival.");
      return;
    }
    if (elegidos.length < MINIMO_JUGADORES) {
      setError(`Elige al menos ${MINIMO_JUGADORES} jugadores.`);
      return;
    }
    const reglas = PRESETS[preset].reglas;
    const sets: MarcadorSet[] = filas.map((f) => ({ nuestro: leerPuntos(f.nuestro), rival: leerPuntos(f.rival) }));
    const mensaje = validarSets(reglas, sets);
    if (mensaje) {
      setError(mensaje);
      return;
    }

    // La lógica del marcador pide una alineación de 6; la hoja no la trae, así que se usan
    // los primeros 6 jugadores elegidos (no afecta las estadísticas)
    const alineacion = elegidos.slice(0, MINIMO_JUGADORES).map((j) => j.id) as Alineacion;
    const partido: Partido = {
      // El id se genera en el teléfono, así que funciona sin conexión
      id: doc(collection(db, "entrenadores", entrenador.uid, "partidos")).id,
      rival: rival.trim(),
      numerosRival: [],
      modo: "escuela",
      reglas,
      fecha: fecha.toISOString(),
      temporadaId: entrenador.temporadaActivaId,
      eventos: eventosDesdeMarcador(alineacion, sets),
      plantilla: crearPlantilla(elegidos),
      capturadoDeHoja: true,
    };

    // Igual que al terminar un partido en vivo: primero pendiente en el teléfono y luego se sube
    await almacenDe(entrenador.uid).agregarPendiente(partido);
    sincronizarPendientes(entrenador.uid);
    router.replace({ pathname: "/partidos/[id]", params: { id: partido.id } });
  }

  return (
    // automaticallyAdjustKeyboardInsets (iOS): deja espacio para el teclado y lleva la vista al campo que se edita
    <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <Text style={styles.ayuda}>Registra un partido que ya se jugó con el marcador de cada set de la hoja de anotación.</Text>

      {/* 1. Fecha y rival */}
      <Tarjeta etiqueta="Partido">
        <Text style={styles.etiqueta}>Fecha</Text>
        {Platform.OS === "ios" ? (
          <DateTimePicker
            value={fecha}
            mode="date"
            display="compact"
            maximumDate={finDeHoy()}
            onChange={(_, v) => v && setFecha(mediodia(v))}
            style={styles.selectorIos}
          />
        ) : (
          <Pressable
            style={styles.botonFecha}
            onPress={() => setMostrarSelector(true)}
            accessibilityRole="button"
            accessibilityLabel="Cambiar fecha"
          >
            <Ionicons name="calendar-outline" size={18} color={colores.acento} />
            <Text style={styles.textoFecha}>{formatoFecha.format(fecha)}</Text>
          </Pressable>
        )}
        {mostrarSelector && <DateTimePicker value={fecha} mode="date" maximumDate={finDeHoy()} onChange={alElegirFecha} />}

        <Campo etiqueta="Rival" value={rival} onChangeText={setRival} placeholder="Nombre del equipo rival" />
        {/* Rivales anteriores, para no escribirlos dos veces */}
        {sugerencias.length > 0 && (
          <View style={styles.sugerencias}>
            {sugerencias.map((nombre) => (
              <Pressable
                key={nombre}
                style={styles.sugerencia}
                onPress={() => setRival(nombre)}
                accessibilityRole="button"
                accessibilityLabel={`Usar rival anterior: ${nombre}`}
              >
                <Ionicons name="time-outline" size={14} color={colores.textoSuave} />
                <Text style={styles.textoSugerencia}>{nombre}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </Tarjeta>

      {/* 2. Reglas: definen a cuántos puntos va cada set y cuántos sets se necesitan */}
      <Tarjeta etiqueta="Reglas">
        <Chips<IdPreset>
          opciones={[
            { valor: "escolar", texto: PRESETS.escolar.nombre },
            { valor: "oficial", texto: PRESETS.oficial.nombre },
            { valor: "prueba2026", texto: PRESETS.prueba2026.nombre },
          ]}
          seleccion={preset}
          onCambiar={setPreset}
        />
        <Text style={styles.ayuda}>
          Al mejor de {PRESETS[preset].reglas.setsParaGanar * 2 - 1} sets · {PRESETS[preset].reglas.puntosPorSet} puntos (decisivo a{" "}
          {PRESETS[preset].reglas.puntosSetDecisivo})
        </Text>
      </Tarjeta>

      {/* 3. Jugadores que participaron */}
      <Tarjeta etiqueta={`Jugadores · ${elegidos.length} elegidos (mínimo ${MINIMO_JUGADORES})`}>
        {activos.length === 0 && <Text style={styles.ayuda}>No hay jugadores activos en el roster.</Text>}
        {activos.map((j) => {
          const elegido = !excluidos.has(j.id);
          return (
            <Pressable
              key={j.id}
              style={styles.filaJugador}
              onPress={() => alternarJugador(j.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: elegido }}
              accessibilityLabel={`#${j.numero} ${j.nombre}`}
            >
              <Ionicons name={elegido ? "checkbox" : "square-outline"} size={24} color={elegido ? colores.acento : colores.textoSuave} />
              <Text style={styles.textoJugador}>
                #{j.numero} {j.nombre}
              </Text>
            </Pressable>
          );
        })}
      </Tarjeta>

      {/* 4. Marcador de cada set */}
      <Tarjeta etiqueta="Marcador por set">
        {filas.map((fila, i) => (
          <View key={i} style={styles.filaSet}>
            <Text style={styles.textoSet}>Set {i + 1}</Text>
            <View style={styles.columnaPuntos}>
              <Campo
                etiqueta={entrenador?.nombreEquipo ?? "Nosotros"}
                value={fila.nuestro}
                onChangeText={(v) => cambiarFila(i, "nuestro", v)}
                keyboardType="number-pad"
                maxLength={2}
              />
            </View>
            <View style={styles.columnaPuntos}>
              <Campo
                etiqueta={rival.trim() || "Rival"}
                value={fila.rival}
                onChangeText={(v) => cambiarFila(i, "rival", v)}
                keyboardType="number-pad"
                maxLength={2}
              />
            </View>
          </View>
        ))}
        <View style={styles.botonesSet}>
          <Boton
            titulo="Agregar set"
            variante="secundario"
            icono="add"
            onPress={() => setFilas([...filas, { nuestro: "", rival: "" }])}
            deshabilitado={filas.length >= PRESETS[preset].reglas.setsParaGanar * 2 - 1}
            estilo={styles.botonSet}
          />
          <Boton
            titulo="Quitar último"
            variante="secundario"
            icono="remove"
            onPress={() => setFilas(filas.slice(0, -1))}
            deshabilitado={filas.length <= 1}
            estilo={styles.botonSet}
          />
        </View>
      </Tarjeta>

      {error && <Text style={styles.error}>{error}</Text>}
      <Boton titulo="Guardar partido" icono="save-outline" onPress={guardar} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: espacio.lg, gap: espacio.lg },
  etiqueta: { fontSize: 13, fontWeight: "600", color: colores.textoSuave },
  ayuda: { fontSize: 13, color: colores.textoSuave },
  error: { color: colores.peligro },
  selectorIos: { alignSelf: "flex-start" },
  botonFecha: {
    flexDirection: "row",
    alignItems: "center",
    gap: espacio.sm,
    minHeight: 44,
    borderRadius: radio.chip,
    borderWidth: 1,
    borderColor: colores.borde,
    paddingHorizontal: espacio.md,
    alignSelf: "flex-start",
  },
  textoFecha: { fontSize: 15, color: colores.texto },
  sugerencias: { flexDirection: "row", flexWrap: "wrap", gap: espacio.sm },
  sugerencia: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 36,
    borderRadius: radio.chip,
    backgroundColor: colores.fondo,
    borderWidth: 1,
    borderColor: colores.borde,
    paddingHorizontal: espacio.md,
  },
  textoSugerencia: { fontSize: 14, color: colores.texto },
  filaJugador: { flexDirection: "row", alignItems: "center", gap: espacio.md, minHeight: 44 },
  textoJugador: { fontSize: 16, color: colores.texto, flexShrink: 1 },
  filaSet: { flexDirection: "row", alignItems: "flex-end", gap: espacio.md },
  textoSet: { width: 48, fontSize: 15, fontWeight: "700", color: colores.texto, paddingBottom: 12 },
  columnaPuntos: { flex: 1 },
  botonesSet: { flexDirection: "row", gap: espacio.sm },
  botonSet: { flex: 1 },
});
