// Lista del roster con acceso para agregar o editar jugadoras.
import { Boton } from "@/components/Boton";
import { colores } from "@/constants/colores";
import { useJugadoras } from "@/hooks/useJugadoras";
import { ETIQUETAS_ROL } from "@/types/jugadora";
import { router } from "expo-router";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RosterScreen() {
  const { jugadoras, cargando } = useJugadoras();

  return (
    <SafeAreaView style={styles.pantalla} edges={["bottom"]}>
      {cargando ? (
        <ActivityIndicator style={styles.cargando} color={colores.acento} />
      ) : (
        <FlatList
          data={jugadoras}
          keyExtractor={(j) => j.id}
          contentContainerStyle={styles.lista}
          ListEmptyComponent={<Text style={styles.vacio}>Todavía no hay jugadoras. Agrega la primera.</Text>}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push({ pathname: "/roster/[id]", params: { id: item.id } })}
              style={[styles.fila, !item.activa && styles.inactiva]}
            >
              <View style={[styles.numero, item.rol === "libero" && styles.numeroLibero]}>
                <Text style={[styles.numeroTexto, item.rol === "libero" && styles.numeroTextoLibero]}>{item.numero}</Text>
              </View>
              <View style={styles.datos}>
                <Text style={styles.nombre}>{item.nombre}</Text>
                <Text style={styles.rol}>
                  {ETIQUETAS_ROL[item.rol]}
                  {item.activa ? "" : " · Inactiva"}
                </Text>
              </View>
            </Pressable>
          )}
        />
      )}
      <View style={styles.pie}>
        <Boton titulo="Agregar jugadora" onPress={() => router.push({ pathname: "/roster/[id]", params: { id: "nueva" } })} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  cargando: { marginTop: 32 },
  lista: { padding: 16, gap: 8 },
  vacio: { textAlign: "center", color: colores.textoSuave, marginTop: 32 },
  fila: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colores.tarjeta,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colores.borde,
    padding: 12,
  },
  inactiva: { opacity: 0.55 },
  numero: { width: 40, height: 40, borderRadius: 20, backgroundColor: colores.borde, alignItems: "center", justifyContent: "center" },
  numeroLibero: { backgroundColor: colores.azulNuestro },
  numeroTexto: { fontWeight: "800", color: colores.texto },
  // Número en blanco sobre el azul de la líbero: el texto oscuro no alcanzaría el contraste mínimo
  numeroTextoLibero: { color: colores.blanco },
  datos: { flex: 1 },
  nombre: { fontSize: 16, fontWeight: "600", color: colores.texto },
  rol: { fontSize: 13, color: colores.textoSuave },
  pie: { padding: 16 },
});
