// Resumen al terminar el partido: ganador, sets y marcador de cada set. Desde aquí se guarda.
import { Boton } from "@/components/Boton";
import { Tarjeta } from "@/components/Tarjeta";
import { colores } from "@/constants/colores";
import { usePartido } from "@/context/PartidoContext";
import { useSesion } from "@/context/SesionContext";
import { Redirect } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

export default function ResumenScreen() {
  const { entrenador } = useSesion();
  const { partido, estado, deshacer, guardarYTerminar } = usePartido();
  const [guardando, setGuardando] = useState(false);

  if (!partido || !estado) return <Redirect href="/(tabs)/inicio" />;
  if (!estado.terminado) return <Redirect href="/partido/en-juego" />;

  const ganamos = estado.ganador === "nuestro";

  // Al guardar o deshacer cambia el estado y los Redirect de arriba llevan a la pantalla correcta
  async function guardar() {
    setGuardando(true);
    await guardarYTerminar();
  }

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <Text style={[styles.resultado, { color: ganamos ? colores.exito : colores.peligro }]}>{ganamos ? "¡Ganamos!" : "Perdimos"}</Text>
      <Text style={styles.sets}>
        {entrenador?.nombreEquipo} {estado.setsGanados.nuestro} – {estado.setsGanados.rival} {partido.rival}
      </Text>

      <Tarjeta etiqueta="Marcador por set">
        {estado.marcadoresSets.map((m, i) => (
          <View key={i} style={styles.fila}>
            <Text style={styles.set}>Set {i + 1}</Text>
            <Text style={[styles.marcador, { color: m.nuestro > m.rival ? colores.exito : colores.peligro }]}>
              {m.nuestro} – {m.rival}
            </Text>
          </View>
        ))}
      </Tarjeta>

      <Boton titulo="Guardar partido" onPress={guardar} cargando={guardando} />
      <Boton titulo="Deshacer último punto" variante="secundario" onPress={deshacer} deshabilitado={guardando} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 16, gap: 14 },
  resultado: { fontSize: 32, fontWeight: "800", textAlign: "center", marginTop: 12 },
  sets: { fontSize: 18, fontWeight: "600", color: colores.texto, textAlign: "center" },
  fila: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6 },
  set: { fontSize: 15, color: colores.texto },
  marcador: { fontSize: 15, fontWeight: "800" },
});
