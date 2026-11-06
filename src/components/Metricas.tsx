// Fila de métricas grandes (por ejemplo: jugados, ganados y perdidos). Se usa en Inicio y en Estadísticas.
// Cada métrica lleva su texto y, si aplica, un ícono: el color solo refuerza.
import { colores } from "@/constants/colores";
import { espacio, texto } from "@/constants/diseno";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

export interface Metrica {
  valor: number | string;
  texto: string;
  color?: string;
  icono?: keyof typeof Ionicons.glyphMap;
}

export function Metricas({ metricas }: { metricas: Metrica[] }) {
  return (
    <View style={styles.fila}>
      {metricas.map((m) => (
        <View key={m.texto} style={styles.metrica} accessible accessibilityLabel={`${m.valor} ${m.texto}`}>
          <Text style={[styles.valor, m.color ? { color: m.color } : null]} maxFontSizeMultiplier={1.4}>
            {m.valor}
          </Text>
          <View style={styles.etiqueta}>
            {m.icono && <Ionicons name={m.icono} size={14} color={m.color ?? colores.textoSuave} />}
            <Text style={styles.texto}>{m.texto}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: "row", justifyContent: "space-around", gap: espacio.sm },
  metrica: { flex: 1, alignItems: "center", gap: 2 },
  valor: { ...texto.metrica, color: colores.texto },
  etiqueta: { flexDirection: "row", alignItems: "center", gap: 4 },
  texto: { fontSize: 13, fontWeight: "500", color: colores.textoSuave },
});
