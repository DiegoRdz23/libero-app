// Editor de un entrenamiento (pestaña Planear, sección 5.5 del diseño): fecha, hora, objetivo y los tres
// bloques (calentamiento, parte principal y vuelta a la calma) con sus ejercicios y minutos.
// El id "nuevo" crea uno; con el parámetro "duplicarDe" el nuevo copia el plan de otro entrenamiento.
import { Boton } from "@/components/Boton";
import { Campo } from "@/components/Campo";
import { HojaOpciones } from "@/components/HojaOpciones";
import { Tarjeta } from "@/components/Tarjeta";
import { colores } from "@/constants/colores";
import { useSesion } from "@/context/SesionContext";
import {
  BIBLIOTECA,
  COLORES_FUNDAMENTO,
  ETIQUETAS_FUNDAMENTO,
  buscarEjercicio,
  ejerciciosPorFundamento,
} from "@/entrenamientos/biblioteca";
import {
  BLOQUES,
  cambiarDia,
  cambiarHora,
  duplicarEntrenamiento,
  duracionTotal,
  enUnaSemana,
  entrenamientoVacio,
  etiquetaDia,
  horaCorta,
  horarioSugerido,
  validarEntrenamiento,
} from "@/entrenamientos/logica";
import { Entrenamiento, Fundamento, IdBloque } from "@/entrenamientos/tipos";
import { useEntrenamientos } from "@/hooks/useEntrenamientos";
import { borrarEntrenamiento, guardarEntrenamiento, nuevoIdEntrenamiento } from "@/services/entrenamientos";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

// Al agregar un ejercicio, primero se ofrecen los del fundamento que corresponde al bloque
const FUNDAMENTO_DEL_BLOQUE: Record<IdBloque, Fundamento | null> = {
  calentamiento: "calentamiento",
  principal: null, // cualquier fundamento técnico o de juego
  vueltaCalma: "vueltaCalma",
};

// Color del fundamento de un ejercicio de la biblioteca (gris si ya no existe en ella)
function colorDeEjercicio(ejercicioId: string): string {
  const ejercicio = buscarEjercicio(ejercicioId);
  return ejercicio ? COLORES_FUNDAMENTO[ejercicio.fundamento] : colores.textoSuave;
}

export default function EntrenamientoScreen() {
  const { id, duplicarDe } = useLocalSearchParams<{ id: string; duplicarDe?: string }>();
  const { entrenador } = useSesion();
  const { entrenamientos, cargando } = useEntrenamientos();
  const esNuevo = id === "nuevo";
  const existente = esNuevo ? undefined : entrenamientos.find((e) => e.id === id);
  const original = duplicarDe ? entrenamientos.find((e) => e.id === duplicarDe) : undefined;
  // El id del entrenamiento nuevo se genera una sola vez; si cambiara en cada render, el formulario se reiniciaría
  const [nuevoId] = useState(() => (entrenador ? nuevoIdEntrenamiento(entrenador.uid) : ""));

  // Al editar o duplicar se espera a que lleguen los datos para llenar el formulario
  const faltanDatos = (!esNuevo && !existente) || (duplicarDe && !original);
  if (faltanDatos || !entrenador) {
    return cargando ? (
      <ActivityIndicator color={colores.acento} style={styles.cargando} />
    ) : (
      <Text style={styles.vacio}>No se encontró el entrenamiento.</Text>
    );
  }

  let inicial: Entrenamiento;
  if (existente) {
    inicial = existente;
  } else {
    inicial = original
      ? duplicarEntrenamiento(original, nuevoId, enUnaSemana(new Date(original.fecha)))
      : entrenamientoVacio(nuevoId, horarioSugerido(new Date()));
  }

  // La "key" reinicia el formulario si cambia el entrenamiento que se edita
  return <Formulario key={inicial.id} inicial={inicial} esNuevo={!existente} uid={entrenador.uid} />;
}

function Formulario({ inicial, esNuevo, uid }: { inicial: Entrenamiento; esNuevo: boolean; uid: string }) {
  const [entrenamiento, setEntrenamiento] = useState<Entrenamiento>(inicial);
  const [selector, setSelector] = useState<"date" | "time" | null>(null);
  const [agregandoEn, setAgregandoEn] = useState<IdBloque | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fecha = new Date(entrenamiento.fecha);
  const total = duracionTotal(entrenamiento);

  function cambiarFecha(nueva: Date) {
    setEntrenamiento({ ...entrenamiento, fecha: nueva.toISOString() });
  }

  // En Android el selector es un diálogo: se cierra solo y avisa si se confirmó ("set") o se canceló
  function alElegirFecha(evento: DateTimePickerEvent, valor?: Date) {
    const modo = selector;
    setSelector(null);
    if (evento.type !== "set" || !valor) return;
    cambiarFecha(modo === "time" ? cambiarHora(fecha, valor) : cambiarDia(fecha, valor));
  }

  function actualizarBloque(bloque: IdBloque, cambio: (lista: Entrenamiento["bloques"][IdBloque]) => Entrenamiento["bloques"][IdBloque]) {
    setEntrenamiento({ ...entrenamiento, bloques: { ...entrenamiento.bloques, [bloque]: cambio(entrenamiento.bloques[bloque]) } });
  }

  function agregarEjercicio(ejercicioId: string) {
    const ejercicio = BIBLIOTECA.find((e) => e.id === ejercicioId);
    if (!ejercicio || !agregandoEn) return;
    actualizarBloque(agregandoEn, (lista) => [...lista, { ejercicioId, nombre: ejercicio.nombre, minutos: ejercicio.minutosSugeridos }]);
    setAgregandoEn(null);
  }

  function guardar() {
    const limpio = { ...entrenamiento, objetivo: entrenamiento.objetivo.trim() };
    const mensaje = validarEntrenamiento(limpio);
    if (mensaje) {
      setError(mensaje);
      return;
    }
    guardarEntrenamiento(uid, limpio);
    router.back();
  }

  function duplicar() {
    // Abre un entrenamiento nuevo con el mismo plan, una semana después
    router.replace({ pathname: "/entrenamiento/[id]", params: { id: "nuevo", duplicarDe: entrenamiento.id } });
  }

  function eliminar() {
    Alert.alert("Eliminar entrenamiento", "Se borrará este entrenamiento y su registro.", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: () => {
          borrarEntrenamiento(uid, entrenamiento.id);
          router.back();
        },
      },
    ]);
  }

  // Opciones de la biblioteca agrupadas por fundamento (cada grupo con su color);
  // el fundamento que corresponde al bloque elegido va primero
  const preferido = agregandoEn ? FUNDAMENTO_DEL_BLOQUE[agregandoEn] : null;
  const opciones = ejerciciosPorFundamento(preferido).map((e) => ({
    clave: e.id,
    texto: e.nombre,
    detalle: `${e.minutosSugeridos} min`,
    grupo: { titulo: ETIQUETAS_FUNDAMENTO[e.fundamento], color: COLORES_FUNDAMENTO[e.fundamento] },
  }));

  return (
    // automaticallyAdjustKeyboardInsets (iOS): deja espacio para el teclado y lleva la vista al campo que se edita
    <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <Stack.Screen options={{ title: esNuevo ? "Nuevo entrenamiento" : "Entrenamiento" }} />

      {/* Fecha y hora */}
      <Text style={styles.etiqueta}>Fecha y hora</Text>
      {Platform.OS === "ios" ? (
        <View style={styles.filaFecha}>
          <DateTimePicker value={fecha} mode="date" display="compact" onChange={(_, v) => v && cambiarFecha(cambiarDia(fecha, v))} />
          <DateTimePicker value={fecha} mode="time" display="compact" onChange={(_, v) => v && cambiarFecha(cambiarHora(fecha, v))} />
        </View>
      ) : (
        <View style={styles.filaFecha}>
          <Pressable style={styles.botonFecha} onPress={() => setSelector("date")}>
            <Ionicons name="calendar-outline" size={18} color={colores.acento} />
            <Text style={styles.textoFecha}>
              {etiquetaDia(fecha, new Date())} ({fecha.toLocaleDateString("es-MX")})
            </Text>
          </Pressable>
          <Pressable style={styles.botonFecha} onPress={() => setSelector("time")}>
            <Ionicons name="time-outline" size={18} color={colores.acento} />
            <Text style={styles.textoFecha}>{horaCorta(fecha)}</Text>
          </Pressable>
        </View>
      )}
      {selector && <DateTimePicker value={fecha} mode={selector} is24Hour onChange={alElegirFecha} />}

      <Campo
        etiqueta="Objetivo"
        value={entrenamiento.objetivo}
        onChangeText={(objetivo) => setEntrenamiento({ ...entrenamiento, objetivo })}
        placeholder="Ej. Mejorar la recepción en W"
      />

      {/* Los tres bloques de la sesión */}
      {BLOQUES.map(({ id: bloque, titulo }) => {
        const lista = entrenamiento.bloques[bloque];
        const minutos = lista.reduce((suma, e) => suma + e.minutos, 0);
        return (
          <Tarjeta key={bloque} etiqueta={`${titulo} · ${minutos} min`}>
            {lista.length === 0 && <Text style={styles.suave}>Sin ejercicios.</Text>}
            {lista.map((ejercicio, i) => (
              <View key={`${ejercicio.ejercicioId}-${i}`} style={styles.ejercicio}>
                {/* Punto con el color del fundamento del ejercicio (ataque, defensa, etc.) */}
                <View style={[styles.punto, { backgroundColor: colorDeEjercicio(ejercicio.ejercicioId) }]} />
                <Pressable
                  style={styles.nombreEjercicio}
                  onPress={() => router.push({ pathname: "/entrenamiento/ejercicio/[id]", params: { id: ejercicio.ejercicioId } })}
                >
                  <Text style={styles.textoEjercicio}>{ejercicio.nombre}</Text>
                </Pressable>
                <TextInput
                  style={styles.minutos}
                  value={String(ejercicio.minutos)}
                  keyboardType="number-pad"
                  maxLength={3}
                  accessibilityLabel={`Minutos de ${ejercicio.nombre}`}
                  onChangeText={(texto) =>
                    actualizarBloque(bloque, (l) => l.map((e, j) => (j === i ? { ...e, minutos: Number(texto.replace(/\D/g, "")) || 0 } : e)))
                  }
                />
                <Text style={styles.suave}>min</Text>
                <Pressable
                  hitSlop={8}
                  accessibilityLabel={`Quitar ${ejercicio.nombre}`}
                  onPress={() => actualizarBloque(bloque, (l) => l.filter((_, j) => j !== i))}
                >
                  <Ionicons name="close-circle-outline" size={22} color={colores.peligro} />
                </Pressable>
              </View>
            ))}
            <Pressable style={styles.agregar} onPress={() => setAgregandoEn(bloque)}>
              <Ionicons name="add-circle-outline" size={18} color={colores.acento} />
              <Text style={styles.textoAgregar}>Agregar ejercicio</Text>
            </Pressable>
          </Tarjeta>
        );
      })}

      <Text style={styles.total}>Duración total: {total} min</Text>

      {error && <Text style={styles.error}>{error}</Text>}
      <Boton titulo="Guardar" onPress={guardar} />
      {!esNuevo && (
        <>
          <Boton titulo="Duplicar para la próxima semana" variante="secundario" onPress={duplicar} />
          <Boton titulo="Eliminar" variante="peligro" icono="trash-outline" onPress={eliminar} />
        </>
      )}

      <HojaOpciones
        visible={agregandoEn !== null}
        titulo="Agregar ejercicio"
        opciones={opciones}
        onElegir={agregarEjercicio}
        onCancelar={() => setAgregandoEn(null)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  cargando: { marginTop: 32 },
  vacio: { textAlign: "center", color: colores.textoSuave, marginTop: 32 },
  contenido: { padding: 16, gap: 14 },
  etiqueta: { fontSize: 13, fontWeight: "600", color: colores.textoSuave },
  filaFecha: { flexDirection: "row", gap: 8, alignItems: "center" },
  botonFecha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colores.tarjeta,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  textoFecha: { fontSize: 15, color: colores.texto },
  suave: { color: colores.textoSuave },
  ejercicio: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 4 },
  punto: { width: 10, height: 10, borderRadius: 5 },
  nombreEjercicio: { flex: 1 },
  textoEjercicio: { fontSize: 15, color: colores.texto, textDecorationLine: "underline" },
  minutos: {
    width: 52,
    textAlign: "center",
    backgroundColor: colores.fondo,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 8,
    paddingVertical: 6,
    fontSize: 15,
    color: colores.texto,
  },
  agregar: { flexDirection: "row", alignItems: "center", gap: 6, paddingTop: 6 },
  textoAgregar: { color: colores.acento, fontWeight: "600" },
  total: { fontSize: 16, fontWeight: "800", color: colores.texto, textAlign: "center" },
  error: { color: colores.peligro },
});
