// Contenedor con fondo de tarjeta y una etiqueta opcional en mayúsculas.
import { colores } from "@/constants/colores";
import { ReactNode } from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";

interface TarjetaProps {
  etiqueta?: string;
  children: ReactNode;
  estilo?: ViewStyle;
}

export function Tarjeta({ etiqueta, children, estilo }: TarjetaProps) {
  return (
    <View style={[styles.tarjeta, estilo]}>
      {etiqueta && <Text style={styles.etiqueta}>{etiqueta}</Text>}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: { backgroundColor: colores.tarjeta, borderRadius: 14, borderWidth: 1, borderColor: colores.borde, padding: 14, gap: 6 },
  etiqueta: { fontSize: 11, fontWeight: "700", letterSpacing: 0.6, textTransform: "uppercase", color: colores.textoSuave },
});
