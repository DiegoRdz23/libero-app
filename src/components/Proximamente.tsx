// Pantalla de relleno para las secciones que todavía no se construyen.
import { colores } from "@/constants/colores";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface ProximamenteProps {
  titulo: string;
  icono: keyof typeof Ionicons.glyphMap;
}

export function Proximamente({ titulo, icono }: ProximamenteProps) {
  return (
    <SafeAreaView style={styles.contenedor} edges={["top"]}>
      <Text style={styles.titulo}>{titulo}</Text>
      <View style={styles.centro}>
        <Ionicons name={icono} size={48} color={colores.textoSuave} />
        <Text style={styles.texto}>Próximamente</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colores.fondo, paddingHorizontal: 16 },
  titulo: { fontSize: 22, fontWeight: "700", color: colores.texto, marginTop: 12 },
  centro: { flex: 1, alignItems: "center", justifyContent: "center", gap: 8 },
  texto: { fontSize: 16, color: colores.textoSuave },
});
