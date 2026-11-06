// Grupo de opciones tipo "chip" donde solo una puede estar seleccionada.
// Para lectores de pantalla se comporta como un grupo de botones de opción (radio): anuncia cuál está elegida.
import { colores } from "@/constants/colores";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface ChipsProps<T extends string> {
  opciones: { valor: T; texto: string }[];
  seleccion: T | null;
  onCambiar: (valor: T) => void;
}

// Los chips miden unos 36 puntos de alto; con este margen táctil se alcanzan los 44 recomendados
const MARGEN_TACTIL = { top: 4, bottom: 4, left: 2, right: 2 };

export function Chips<T extends string>({ opciones, seleccion, onCambiar }: ChipsProps<T>) {
  return (
    <View style={styles.grupo} accessibilityRole="radiogroup">
      {opciones.map(({ valor, texto }) => {
        const activa = valor === seleccion;
        return (
          <Pressable
            key={valor}
            onPress={() => onCambiar(valor)}
            style={[styles.chip, activa && styles.activa]}
            hitSlop={MARGEN_TACTIL}
            accessibilityRole="radio"
            accessibilityState={{ selected: activa, checked: activa }}
            accessibilityLabel={texto}
          >
            <Text style={[styles.texto, activa && styles.textoActivo]}>{texto}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grupo: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { borderRadius: 20, borderWidth: 1, borderColor: colores.borde, backgroundColor: colores.tarjeta, paddingHorizontal: 14, paddingVertical: 8 },
  activa: { backgroundColor: colores.acento, borderColor: colores.acento },
  texto: { color: colores.texto },
  textoActivo: { color: "#ffffff", fontWeight: "600" },
});
