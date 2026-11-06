// Etiqueta pequeña de estado ("Sincronizado", "En curso", "Pendiente"...).
// Siempre combina ícono y texto, y el texto va oscuro sobre un fondo suave: el color nunca es la única señal.
import { colores } from "@/constants/colores";
import { espacio } from "@/constants/diseno";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

export type TonoEstado = "exito" | "alerta" | "peligro" | "neutral";

const fondos: Record<TonoEstado, string> = {
  exito: colores.verdeSuave,
  alerta: colores.amarilloSuave,
  peligro: colores.peligroSuave,
  neutral: colores.fondo,
};

const coloresIcono: Record<TonoEstado, string> = {
  exito: colores.exito,
  alerta: colores.amarillo,
  peligro: colores.peligro,
  neutral: colores.textoSuave,
};

interface InsigniaEstadoProps {
  texto: string;
  tono: TonoEstado;
  icono: keyof typeof Ionicons.glyphMap;
}

export function InsigniaEstado({ texto, tono, icono }: InsigniaEstadoProps) {
  return (
    <View style={[styles.insignia, { backgroundColor: fondos[tono] }]} accessibilityRole="text" accessibilityLabel={texto}>
      <Ionicons name={icono} size={14} color={coloresIcono[tono]} />
      <Text style={styles.texto}>{texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  insignia: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: espacio.xs,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  texto: { fontSize: 12, fontWeight: "700", color: colores.texto },
});
