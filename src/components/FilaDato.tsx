// Fila de una tabla de estadísticas: etiqueta a la izquierda, valor a la derecha y, si hay, un detalle abajo.
import { colores } from "@/constants/colores";
import { StyleSheet, Text, View } from "react-native";

interface FilaDatoProps {
  etiqueta: string;
  valor: string | number;
  detalle?: string; // por ejemplo "Ataque 3 · Bloqueo 1"
  ultima?: boolean; // la última fila no lleva separador
  colorValor?: string;
}

export function FilaDato({ etiqueta, valor, detalle, ultima, colorValor }: FilaDatoProps) {
  return (
    <View style={[styles.fila, !ultima && styles.separador]}>
      <View style={styles.encabezado}>
        <Text style={styles.etiqueta} numberOfLines={1}>
          {etiqueta}
        </Text>
        <Text style={[styles.valor, colorValor ? { color: colorValor } : null]}>{valor}</Text>
      </View>
      {detalle ? <Text style={styles.detalle}>{detalle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fila: { paddingVertical: 8, gap: 2 },
  separador: { borderBottomWidth: 1, borderBottomColor: colores.borde },
  encabezado: { flexDirection: "row", alignItems: "center", gap: 8 },
  etiqueta: { flex: 1, fontSize: 15, color: colores.texto },
  valor: { fontSize: 15, fontWeight: "800", color: colores.texto },
  detalle: { fontSize: 12, color: colores.textoSuave },
});
