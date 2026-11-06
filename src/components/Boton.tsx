// Botón base de la app (sección 6.2 de "Pizarra del entrenador").
// Variantes: acento (acción principal), azul/naranja (equipos), secundario (acción de apoyo)
// y peligro (acción destructiva: texto rojo con borde, para no confundirla con la principal).
// Puede llevar un ícono, siempre acompañado de texto.
import { colores } from "@/constants/colores";
import { ALTURA_TACTIL, espacio, radio } from "@/constants/diseno";
import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from "react-native";

type Variante = "acento" | "azul" | "naranja" | "secundario" | "peligro";

interface BotonProps {
  titulo: string;
  onPress: () => void;
  variante?: Variante;
  icono?: keyof typeof Ionicons.glyphMap;
  deshabilitado?: boolean;
  cargando?: boolean;
  estilo?: ViewStyle;
}

const fondos: Record<Variante, string> = {
  acento: colores.acento,
  azul: colores.azulNuestro,
  naranja: colores.naranjaRival,
  secundario: colores.tarjeta,
  peligro: colores.tarjeta,
};

const coloresTexto: Record<Variante, string> = {
  acento: colores.blanco,
  azul: colores.blanco,
  naranja: colores.blanco,
  secundario: colores.texto,
  peligro: colores.peligro,
};

export function Boton({ titulo, onPress, variante = "acento", icono, deshabilitado, cargando, estilo }: BotonProps) {
  const inactivo = deshabilitado || cargando;
  const colorTexto = coloresTexto[variante];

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
        variante === "peligro" && styles.bordePeligro,
        estilo,
      ]}
    >
      {cargando ? (
        <ActivityIndicator color={colorTexto} />
      ) : (
        <>
          {icono && <Ionicons name={icono} size={20} color={colorTexto} />}
          <Text style={[styles.texto, { color: colorTexto }]}>{titulo}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: {
    minHeight: ALTURA_TACTIL + 6,
    borderRadius: radio.boton,
    paddingVertical: espacio.md,
    paddingHorizontal: espacio.lg,
    flexDirection: "row",
    gap: espacio.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  bordeado: { borderWidth: 1, borderColor: colores.borde },
  bordePeligro: { borderWidth: 1, borderColor: colores.peligro },
  texto: { fontSize: 16, fontWeight: "700" },
});
