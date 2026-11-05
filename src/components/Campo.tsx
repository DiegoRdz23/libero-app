// Campo de texto con etiqueta, usado en los formularios.
import { colores } from "@/constants/colores";
import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";

interface CampoProps extends TextInputProps {
  etiqueta: string;
}

export function Campo({ etiqueta, style, ...props }: CampoProps) {
  return (
    <View style={styles.contenedor}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <TextInput placeholderTextColor={colores.textoSuave} style={[styles.input, style]} {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: 6 },
  etiqueta: { fontSize: 13, fontWeight: "600", color: colores.textoSuave },
  input: {
    backgroundColor: colores.tarjeta,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: colores.texto,
  },
});
