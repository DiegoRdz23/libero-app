// Pestaña Marcador: continuar el partido en curso o crear uno nuevo (rival, modo y reglas).
import { Boton } from "@/components/Boton";
import { Campo } from "@/components/Campo";
import { Chips } from "@/components/Chips";
import { Tarjeta } from "@/components/Tarjeta";
import { colores } from "@/constants/colores";
import { espacio, radio, texto } from "@/constants/diseno";
import { usePartido } from "@/context/PartidoContext";
import { useSesion } from "@/context/SesionContext";
import { resumirRivales } from "@/estadisticas/calculos";
import { usePartidos } from "@/hooks/usePartidos";
import { leerNumerosRival, sugerirRivales } from "@/marcador/formulario";
import { IdPreset, PRESETS } from "@/marcador/presets";
import { ModoCaptura, ReglasPartido } from "@/marcador/tipos";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type OpcionPreset = IdPreset | "personalizado";

// Campos editables en el preset "Personalizado", con su etiqueta
const CAMPOS_REGLAS: { clave: keyof ReglasPartido; etiqueta: string }[] = [
  { clave: "setsParaGanar", etiqueta: "Sets para ganar" },
  { clave: "puntosPorSet", etiqueta: "Puntos por set" },
  { clave: "puntosSetDecisivo", etiqueta: "Puntos del set decisivo" },
  { clave: "diferenciaMinima", etiqueta: "Diferencia mínima" },
  { clave: "cambioLadoDecisivo", etiqueta: "Cambio de lado en el decisivo (puntos)" },
  { clave: "tiemposPorSet", etiqueta: "Tiempos por set" },
  { clave: "sustitucionesPorSet", etiqueta: "Sustituciones por set" },
];

export default function MarcadorScreen() {
  const { entrenador } = useSesion();
  const { partido, estado, iniciar } = usePartido();
  const { partidos } = usePartidos();

  const [rival, setRival] = useState("");
  const [numerosTexto, setNumerosTexto] = useState("");
  const [modo, setModo] = useState<ModoCaptura>("escuela");
  const [preset, setPreset] = useState<OpcionPreset>("oficial");
  const [personalizadas, setPersonalizadas] = useState<Record<keyof ReglasPartido, string>>(() => {
    const base = PRESETS.oficial.reglas;
    return Object.fromEntries(Object.entries(base).map(([k, v]) => [k, String(v)])) as Record<keyof ReglasPartido, string>;
  });
  const [error, setError] = useState<string | null>(null);

  // Si hay un partido a medias, solo se ofrece continuarlo
  if (partido && estado) {
    const destino = estado.terminado ? "/partido/resumen" : estado.esperandoAlineacion ? "/partido/alineacion" : "/partido/en-juego";
    return (
      <SafeAreaView style={styles.pantalla} edges={["top"]}>
        <ScrollView contentContainerStyle={styles.contenido}>
          <Text style={styles.titulo}>Marcador</Text>
          <Tarjeta etiqueta="Partido en curso" variante="principal">
            <Text style={styles.enCursoPrincipal}>
              {entrenador?.nombreEquipo} vs {partido.rival}
            </Text>
            <Text style={styles.suavePrincipal}>
              Sets {estado.setsGanados.nuestro} – {estado.setsGanados.rival}
            </Text>
          </Tarjeta>
          <Boton titulo="Continuar partido" icono="play" onPress={() => router.push(destino)} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Nombres de rivales anteriores (del más reciente al más viejo) que coinciden con lo escrito
  const sugerencias = sugerirRivales(
    resumirRivales(partidos).map((r) => r.rival),
    rival,
  );

  async function empezar() {
    setError(null);
    if (!rival.trim()) {
      setError("Escribe el nombre del rival.");
      return;
    }
    const numerosRival = numerosTexto.trim() ? leerNumerosRival(numerosTexto) : [];
    if (numerosRival === null) {
      setError("Los números del rival deben ir del 1 al 99, separados por comas y sin repetir.");
      return;
    }

    let reglas: ReglasPartido;
    if (preset === "personalizado") {
      const valores = { ...PRESETS.oficial.reglas };
      for (const { clave } of CAMPOS_REGLAS) valores[clave] = Number(personalizadas[clave]);
      const invalido = Object.values(valores).some((v) => !Number.isInteger(v) || v < 1);
      if (invalido) {
        setError("Todas las reglas deben ser números enteros mayores que 0.");
        return;
      }
      reglas = valores;
    } else {
      reglas = PRESETS[preset].reglas;
    }

    await iniciar({ rival: rival.trim(), numerosRival, modo, reglas });
    router.push("/partido/alineacion");
  }

  return (
    <SafeAreaView style={styles.pantalla} edges={["top"]}>
      <KeyboardAvoidingView style={styles.pantalla} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
          <Text style={styles.titulo}>Nuevo partido</Text>

          {/* 1. Partido: nuestro equipo contra el rival */}
          <Tarjeta etiqueta="Partido">
            <Text style={styles.enCurso}>{entrenador?.nombreEquipo}</Text>
            <Text style={styles.contra}>contra</Text>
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
            <Campo
              etiqueta="Números del rival (opcional)"
              value={numerosTexto}
              onChangeText={setNumerosTexto}
              placeholder="Ej. 3, 7, 10, 12"
              keyboardType="numbers-and-punctuation"
            />
          </Tarjeta>

          {/* 2. Captura: qué tanto detalle se registra en cada punto */}
          <Tarjeta etiqueta="Modo de captura">
            <Chips<ModoCaptura>
              opciones={[
                { valor: "escuela", texto: "Escuela" },
                { valor: "competencia", texto: "Competencia" },
              ]}
              seleccion={modo}
              onCambiar={setModo}
            />
            <Text style={styles.ayuda}>
              {modo === "escuela" ? "Registra quién hizo cada punto." : "Además registra si fue ataque, saque directo o bloqueo, y el tipo de error."}
            </Text>
          </Tarjeta>

          {/* 3. Reglas: un preset y, si se elige "Personalizado", los ajustes avanzados */}
          <Tarjeta etiqueta="Reglas">
            <Chips<OpcionPreset>
              opciones={[
                { valor: "oficial", texto: PRESETS.oficial.nombre },
                { valor: "prueba2026", texto: PRESETS.prueba2026.nombre },
                { valor: "escolar", texto: PRESETS.escolar.nombre },
                { valor: "personalizado", texto: "Personalizado" },
              ]}
              seleccion={preset}
              onCambiar={setPreset}
            />
            {preset !== "personalizado" && (
              <Text style={styles.ayuda}>
                Al mejor de {PRESETS[preset].reglas.setsParaGanar * 2 - 1} sets · {PRESETS[preset].reglas.puntosPorSet} puntos (decisivo a{" "}
                {PRESETS[preset].reglas.puntosSetDecisivo}) · {PRESETS[preset].reglas.sustitucionesPorSet} sustituciones por set
              </Text>
            )}
          </Tarjeta>

          {preset === "personalizado" && (
            <Tarjeta etiqueta="Ajustes avanzados" variante="vacio">
              {CAMPOS_REGLAS.map(({ clave, etiqueta }) => (
                <Campo
                  key={clave}
                  etiqueta={etiqueta}
                  value={personalizadas[clave]}
                  onChangeText={(valor) => setPersonalizadas({ ...personalizadas, [clave]: valor })}
                  keyboardType="number-pad"
                />
              ))}
            </Tarjeta>
          )}

          {error && <Text style={styles.error}>{error}</Text>}
          <Boton titulo="Empezar partido" icono="play" onPress={empezar} />
          {/* Para partidos que ya se jugaron y solo se tienen en la hoja de anotación */}
          <Boton
            titulo="Capturar partido ya jugado"
            variante="secundario"
            icono="document-text-outline"
            onPress={() => router.push("/partidos/capturar")}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  contenido: { padding: espacio.lg, gap: espacio.lg },
  titulo: { ...texto.tituloPantalla, color: colores.texto },
  enCurso: { fontSize: 18, fontWeight: "700", color: colores.texto },
  enCursoPrincipal: { fontSize: 18, fontWeight: "700", color: colores.blanco },
  suavePrincipal: { color: colores.sobreAcentoSuave },
  contra: { fontSize: 13, color: colores.textoSuave },
  ayuda: { fontSize: 13, color: colores.textoSuave },
  error: { color: colores.peligro },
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
});
