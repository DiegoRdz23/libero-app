// Marca gráfica sencilla de Líbero: un cuadro con la "L" y el nombre. Se usa en el acceso y en Inicio.
import { colores } from "@/constants/colores";
import { espacio } from "@/constants/diseno";
import { StyleSheet, Text, View } from "react-native";

export function Marca({ grande = false }: { grande?: boolean }) {
  const lado = grande ? 56 : 28;
  return (
    <View style={styles.marca} accessibilityRole="header" accessibilityLabel="Líbero">
      <View style={[styles.logo, { width: lado, height: lado, borderRadius: lado * 0.28 }]}>
        <Text style={[styles.letra, { fontSize: lado * 0.58 }]}>L</Text>
      </View>
      <Text style={[styles.nombre, grande && styles.nombreGrande]}>Líbero</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  marca: { flexDirection: "row", alignItems: "center", gap: espacio.sm },
  logo: { backgroundColor: colores.acento, alignItems: "center", justifyContent: "center" },
  letra: { color: colores.blanco, fontWeight: "800" },
  nombre: { fontSize: 16, fontWeight: "800", color: colores.acento },
  nombreGrande: { fontSize: 34 },
});
