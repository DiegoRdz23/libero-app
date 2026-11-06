// Roster como plantilla del equipo ("Pizarra del entrenador", sección 5.6): las jugadoras activas
// agrupadas por rol y las inactivas al final. La líbero se marca con color y también con texto.
import { Boton } from "@/components/Boton";
import { colores } from "@/constants/colores";
import { espacio, radio } from "@/constants/diseno";
import { useJugadoras } from "@/hooks/useJugadoras";
import { agruparPorRol } from "@/roster/roster";
import { ETIQUETAS_ROL, Jugadora } from "@/types/jugadora";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { ActivityIndicator, Pressable, SectionList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RosterScreen() {
  const { jugadoras, cargando } = useJugadoras();
  const activas = jugadoras.filter((j) => j.activa).length;

  return (
    <SafeAreaView style={styles.pantalla} edges={["bottom"]}>
      {cargando ? (
        <ActivityIndicator style={styles.cargando} color={colores.acento} />
      ) : (
        <SectionList<Jugadora, { titulo: string }>
          sections={agruparPorRol(jugadoras)}
          keyExtractor={(j) => j.id}
          contentContainerStyle={styles.lista}
          stickySectionHeadersEnabled={false}
          ListHeaderComponent={
            jugadoras.length > 0 ? (
              <Text style={styles.resumen}>
                {activas} {activas === 1 ? "jugadora activa" : "jugadoras activas"} de {jugadoras.length}
              </Text>
            ) : undefined
          }
          ListEmptyComponent={
            <View style={styles.vacio}>
              <Ionicons name="people-outline" size={40} color={colores.textoSuave} />
              <Text style={styles.textoVacio}>Todavía no hay jugadoras. Agrega la primera con el botón de abajo.</Text>
            </View>
          }
          renderSectionHeader={({ section }) => <Text style={styles.seccion}>{section.titulo}</Text>}
          renderItem={({ item }) => {
            const esLibero = item.rol === "libero";
            return (
              <Pressable
                onPress={() => router.push({ pathname: "/roster/[id]", params: { id: item.id } })}
                style={({ pressed }) => [styles.fila, !item.activa && styles.inactiva, pressed && styles.presionada]}
                accessibilityRole="button"
                accessibilityLabel={`#${item.numero} ${item.nombre}, ${ETIQUETAS_ROL[item.rol]}${item.activa ? "" : ", inactiva"}`}
              >
                <View style={[styles.numero, esLibero && styles.numeroLibero]}>
                  <Text style={[styles.numeroTexto, esLibero && styles.numeroTextoLibero]}>{item.numero}</Text>
                </View>
                <View style={styles.datos}>
                  <Text style={styles.nombre}>{item.nombre}</Text>
                  <Text style={styles.rol}>
                    {ETIQUETAS_ROL[item.rol]}
                    {item.activa ? "" : " · Inactiva"}
                  </Text>
                </View>
                {/* La líbero se distingue con una etiqueta de texto, no solo con el color del número */}
                {esLibero && (
                  <View style={styles.insigniaLibero}>
                    <Text style={styles.textoInsigniaLibero}>LÍBERO</Text>
                  </View>
                )}
                <Ionicons name="chevron-forward" size={16} color={colores.textoSuave} />
              </Pressable>
            );
          }}
        />
      )}
      <View style={styles.pie}>
        <Boton
          titulo="Agregar jugadora"
          icono="person-add-outline"
          onPress={() => router.push({ pathname: "/roster/[id]", params: { id: "nueva" } })}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  cargando: { marginTop: 32 },
  lista: { padding: espacio.lg, gap: espacio.sm },
  resumen: { fontSize: 14, color: colores.textoSuave },
  vacio: { alignItems: "center", gap: espacio.sm, marginTop: 48, paddingHorizontal: espacio.xl },
  textoVacio: { textAlign: "center", color: colores.textoSuave, fontSize: 15 },
  seccion: { fontSize: 15, fontWeight: "700", color: colores.texto, marginTop: espacio.md },
  fila: {
    flexDirection: "row",
    alignItems: "center",
    gap: espacio.md,
    backgroundColor: colores.tarjeta,
    borderRadius: radio.boton,
    borderWidth: 1,
    borderColor: colores.borde,
    padding: espacio.md,
  },
  inactiva: { opacity: 0.6 },
  presionada: { opacity: 0.7 },
  numero: { width: 40, height: 40, borderRadius: 20, backgroundColor: colores.fondo, borderWidth: 1, borderColor: colores.borde, alignItems: "center", justifyContent: "center" },
  numeroLibero: { backgroundColor: colores.azulNuestro, borderColor: colores.azulNuestro },
  numeroTexto: { fontWeight: "800", color: colores.texto },
  // Número en blanco sobre el azul de la líbero: el texto oscuro no alcanzaría el contraste mínimo
  numeroTextoLibero: { color: colores.blanco },
  datos: { flex: 1 },
  nombre: { fontSize: 16, fontWeight: "600", color: colores.texto },
  rol: { fontSize: 13, color: colores.textoSuave },
  insigniaLibero: { backgroundColor: colores.azulNuestro, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  textoInsigniaLibero: { fontSize: 11, fontWeight: "800", letterSpacing: 0.6, color: colores.blanco },
  pie: { padding: espacio.lg },
});
