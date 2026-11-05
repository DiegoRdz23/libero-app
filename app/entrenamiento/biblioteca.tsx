// Biblioteca de ejercicios agrupada por fundamento. Al tocar un ejercicio se abre su ficha.
import { colores } from "@/constants/colores";
import { BIBLIOTECA, ETIQUETAS_FUNDAMENTO, ETIQUETAS_NIVEL } from "@/entrenamientos/biblioteca";
import { Ejercicio, Fundamento } from "@/entrenamientos/tipos";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, SectionList, StyleSheet, Text, View } from "react-native";

// Secciones en el orden de una sesión: calentamiento, fundamentos, juego y vuelta a la calma
const ORDEN = Object.keys(ETIQUETAS_FUNDAMENTO) as Fundamento[];
const SECCIONES = ORDEN.map((fundamento) => ({
  titulo: ETIQUETAS_FUNDAMENTO[fundamento],
  data: BIBLIOTECA.filter((e) => e.fundamento === fundamento),
})).filter((s) => s.data.length > 0);

export default function BibliotecaScreen() {
  return (
    <SectionList<Ejercicio, { titulo: string }>
      sections={SECCIONES}
      keyExtractor={(e) => e.id}
      contentContainerStyle={styles.lista}
      stickySectionHeadersEnabled={false}
      renderSectionHeader={({ section }) => <Text style={styles.seccion}>{section.titulo}</Text>}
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
  seccion: { fontSize: 12, fontWeight: "700", letterSpacing: 0.6, textTransform: "uppercase", color: colores.textoSuave, marginTop: 10 },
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
