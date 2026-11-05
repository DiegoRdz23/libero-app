// Biblioteca de ejercicios agrupada por fundamento. Al tocar un ejercicio se abre su ficha.
import { colores } from "@/constants/colores";
import { BIBLIOTECA, COLORES_FUNDAMENTO, ETIQUETAS_FUNDAMENTO, ETIQUETAS_NIVEL, ORDEN_FUNDAMENTOS } from "@/entrenamientos/biblioteca";
import { Ejercicio } from "@/entrenamientos/tipos";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, SectionList, StyleSheet, Text, View } from "react-native";

// Secciones en el orden de una sesión (calentamiento, fundamentos, juego y vuelta a la calma), cada una con su color
const SECCIONES = ORDEN_FUNDAMENTOS.map((fundamento) => ({
  titulo: ETIQUETAS_FUNDAMENTO[fundamento],
  color: COLORES_FUNDAMENTO[fundamento],
  data: BIBLIOTECA.filter((e) => e.fundamento === fundamento),
})).filter((s) => s.data.length > 0);

export default function BibliotecaScreen() {
  return (
    <SectionList<Ejercicio, { titulo: string; color: string }>
      sections={SECCIONES}
      keyExtractor={(e) => e.id}
      contentContainerStyle={styles.lista}
      stickySectionHeadersEnabled={false}
      renderSectionHeader={({ section }) => (
        <View style={styles.seccion}>
          <View style={[styles.punto, { backgroundColor: section.color }]} />
          <Text style={[styles.tituloSeccion, { color: section.color }]}>{section.titulo}</Text>
        </View>
      )}
      renderItem={({ item }) => (
        <Pressable
          onPress={() => router.push({ pathname: "/entrenamiento/ejercicio/[id]", params: { id: item.id } })}
          style={({ pressed }) => [styles.fila, pressed && styles.presionada]}
        >
          <View style={styles.datos}>
            <Text style={styles.nombre}>{item.nombre}</Text>
            <Text style={styles.detalle}>
              {ETIQUETAS_NIVEL[item.nivel]} · {item.minutosSugeridos} min
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colores.textoSuave} />
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  lista: { padding: 16, gap: 6 },
  seccion: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 14 },
  punto: { width: 10, height: 10, borderRadius: 5 },
  tituloSeccion: { fontSize: 13, fontWeight: "800", letterSpacing: 0.6, textTransform: "uppercase" },
  fila: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colores.tarjeta,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colores.borde,
    padding: 12,
  },
  presionada: { opacity: 0.7 },
  datos: { flex: 1 },
  nombre: { fontSize: 15, fontWeight: "600", color: colores.texto },
  detalle: { fontSize: 12, color: colores.textoSuave },
});
