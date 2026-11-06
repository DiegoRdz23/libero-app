// Lista de equipos rivales con su historial contra nosotros, del enfrentamiento más reciente al más viejo.
import { colores } from "@/constants/colores";
import { resumirRivales } from "@/estadisticas/calculos";
import { usePartidos } from "@/hooks/usePartidos";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";

const formatoFecha = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", year: "numeric" });

export default function RivalesScreen() {
  const { partidos, cargando } = usePartidos();
  const rivales = resumirRivales(partidos);

  if (cargando && partidos.length === 0) {
    return <ActivityIndicator color={colores.acento} style={styles.cargando} />;
  }

  return (
    <FlatList
      data={rivales}
      keyExtractor={(r) => r.clave}
      contentContainerStyle={styles.lista}
      ListEmptyComponent={<Text style={styles.vacio}>Todavía no hay partidos contra ningún rival.</Text>}
      renderItem={({ item }) => (
        <Pressable
          onPress={() => router.push({ pathname: "/rivales/[clave]", params: { clave: item.clave } })}
          style={({ pressed }) => [styles.fila, pressed && styles.presionada]}
        >
          <View style={styles.datos}>
            <Text style={styles.nombre}>{item.rival}</Text>
            <Text style={styles.detalle}>
              {item.jugados} {item.jugados === 1 ? "partido" : "partidos"} · último el {formatoFecha.format(new Date(item.ultimaFecha))}
            </Text>
          </View>
          {/* Texto completo, no solo "G" y "P" con color */}
          <View style={styles.balance}>
            <Text style={[styles.balanceTexto, { color: colores.exito }]}>
              {item.ganados} {item.ganados === 1 ? "ganado" : "ganados"}
            </Text>
            <Text style={[styles.balanceTexto, { color: colores.peligro }]}>
              {item.perdidos} {item.perdidos === 1 ? "perdido" : "perdidos"}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colores.textoSuave} />
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  cargando: { marginTop: 32 },
  lista: { padding: 16, gap: 8 },
  vacio: { textAlign: "center", color: colores.textoSuave, marginTop: 32 },
  fila: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colores.tarjeta,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colores.borde,
    padding: 12,
  },
  presionada: { opacity: 0.7 },
  datos: { flex: 1 },
  nombre: { fontSize: 16, fontWeight: "600", color: colores.texto },
  detalle: { fontSize: 12, color: colores.textoSuave },
  balance: { alignItems: "flex-end" },
  balanceTexto: { fontSize: 13, fontWeight: "800" },
});
