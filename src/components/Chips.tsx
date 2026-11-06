// Grupo de opciones tipo "chip" donde solo una puede estar seleccionada.
// La opción elegida se distingue con más de una señal (fondo, texto en negritas y una palomita),
// no solo con el color. Para lectores de pantalla se comporta como un grupo de botones de opción (radio).
import { colores } from "@/constants/colores";
import { ALTURA_TACTIL, espacio, radio } from "@/constants/diseno";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface ChipsProps<T extends string> {
  opciones: { valor: T; texto: string }[];
  seleccion: T | null;
  onCambiar: (valor: T) => void;
}

export function Chips<T extends string>({ opciones, seleccion, onCambiar }: ChipsProps<T>) {
  return (
    <View style={styles.grupo} accessibilityRole="radiogroup">
      {opciones.map(({ valor, texto }) => {
        const activa = valor === seleccion;
        return (
          <Pressable
            key={valor}
            onPress={() => onCambiar(valor)}
            style={({ pressed }) => [styles.chip, activa && styles.activa, pressed && styles.presionada]}
            accessibilityRole="radio"
            accessibilityState={{ selected: activa, checked: activa }}
            accessibilityLabel={texto}
          >
            {activa && <Ionicons name="checkmark" size={16} color={colores.blanco} />}
            <Text style={[styles.texto, activa && styles.textoActivo]}>{texto}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grupo: { flexDirection: "row", flexWrap: "wrap", gap: espacio.sm },
  chip: {
    minHeight: ALTURA_TACTIL,
    flexDirection: "row",
    alignItems: "center",
    gap: espacio.xs,
    borderRadius: radio.chip,
    borderWidth: 1,
    borderColor: colores.borde,
    backgroundColor: colores.tarjeta,
    paddingHorizontal: 14,
  },
  activa: { backgroundColor: colores.acento, borderColor: colores.acento },
  presionada: { opacity: 0.7 },
  texto: { fontSize: 15, color: colores.texto },
  textoActivo: { color: colores.blanco, fontWeight: "700" },
});
