// Botón base de la app con variantes de color.
import { colores } from "@/constants/colores";
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from "react-native";

type Variante = "acento" | "azul" | "rojo" | "secundario";

interface BotonProps {
  titulo: string;
  onPress: () => void;
  variante?: Variante;
  deshabilitado?: boolean;
  cargando?: boolean;
  estilo?: ViewStyle;
}

const fondos: Record<Variante, string> = {
  acento: colores.acento,
  azul: colores.azulNuestro,
  rojo: colores.rojoRival,
  secundario: colores.tarjeta,
};

export function Boton({ titulo, onPress, variante = "acento", deshabilitado, cargando, estilo }: BotonProps) {
  const inactivo = deshabilitado || cargando;
  const colorTexto = variante === "secundario" ? colores.texto : "#ffffff";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={titulo}
      // Anuncia si el botón está deshabilitado o procesando (por ejemplo, mientras se guarda)
      accessibilityState={{ disabled: !!inactivo, busy: !!cargando }}
      onPress={onPress}
      disabled={inactivo}
      style={({ pressed }) => [
        styles.boton,
        { backgroundColor: fondos[variante], opacity: inactivo ? 0.5 : pressed ? 0.8 : 1 },
        variante === "secundario" && styles.bordeado,
        estilo,
      ]}
    >
      {cargando ? <ActivityIndicator color={colorTexto} /> : <Text style={[styles.texto, { color: colorTexto }]}>{titulo}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: { borderRadius: 12, paddingVertical: 14, paddingHorizontal: 16, alignItems: "center", justifyContent: "center" },
  bordeado: { borderWidth: 1, borderColor: colores.borde },
  texto: { fontSize: 16, fontWeight: "700" },
});
