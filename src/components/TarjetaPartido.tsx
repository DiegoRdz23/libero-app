// Fila con el resultado de un partido: rival, G/P con sets y fecha corta. Si se pasa onPress, se puede tocar.
import { colores } from "@/constants/colores";
import { PartidoGuardado } from "@/marcador/tipos";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

const formatoFecha = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short" });

interface TarjetaPartidoProps {
  partido: PartidoGuardado;
  ultima?: boolean; // la última fila no lleva separador
  onPress?: () => void;
}

export function TarjetaPartido({ partido, ultima, onPress }: TarjetaPartidoProps) {
  const { resumen } = partido;
  const resultado = `${resumen.ganado ? "G" : "P"} ${resumen.setsNuestro}-${resumen.setsRival}`;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.fila, !ultima && styles.separador, pressed && styles.presionada]}
      accessibilityRole={onPress ? "button" : undefined}
    >
      <View style={styles.datos}>
        <Text style={styles.rival}>vs {partido.rival}</Text>
        <Text style={styles.fecha}>
          {formatoFecha.format(new Date(partido.fecha))}
          {partido.pendiente ? " · pendiente de subir" : ""}
        </Text>
      </View>
      <Text style={[styles.resultado, { color: resumen.ganado ? colores.gana : colores.pierde }]}>{resultado}</Text>
      {onPress && <Ionicons name="chevron-forward" size={16} color={colores.textoSuave} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "center", paddingVertical: 8, gap: 6 },
  separador: { borderBottomWidth: 1, borderBottomColor: colores.borde },
  presionada: { opacity: 0.6 },
  datos: { flex: 1 },
  rival: { fontSize: 15, color: colores.texto, fontWeight: "500" },
  fecha: { fontSize: 12, color: colores.textoSuave },
  resultado: { fontSize: 15, fontWeight: "800" },
});
