// Inicio (dashboard): partido en curso, próximo entrenamiento, últimos 5 partidos y roster.
import { Tarjeta } from "@/components/Tarjeta";
import { TarjetaPartido } from "@/components/TarjetaPartido";
import { colores } from "@/constants/colores";
import { usePartido } from "@/context/PartidoContext";
import { useSesion } from "@/context/SesionContext";
import { useJugadoras } from "@/hooks/useJugadoras";
import { usePartidos } from "@/hooks/usePartidos";
import { sincronizarPendientes } from "@/services/partidos";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function InicioScreen() {
  const { entrenador, cerrarSesion } = useSesion();
  const { jugadoras } = useJugadoras();
  const { partido: enCurso } = usePartido();
  const { partidos: todos } = usePartidos();
  const partidos = todos.slice(0, 5);
  const uid = entrenador?.uid;

  // El ícono de salir está junto al nombre del equipo: se confirma para evitar toques accidentales
  function confirmarCierre() {
    Alert.alert("Cerrar sesión", "¿Quieres salir de tu cuenta?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Salir", style: "destructive", onPress: cerrarSesion },
    ]);
  }

  // Cada vez que se entra a Inicio se intentan subir los partidos pendientes
  useFocusEffect(
    useCallback(() => {
      if (uid) sincronizarPendientes(uid);
    }, [uid]),
  );

  const activas = jugadoras.filter((j) => j.activa);

  return (
    <SafeAreaView style={styles.pantalla} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.contenido}>
        <View style={styles.encabezado}>
          <Text style={styles.equipo}>{entrenador?.nombreEquipo}</Text>
          <Pressable onPress={confirmarCierre} hitSlop={10} accessibilityLabel="Cerrar sesión">
            <Ionicons name="log-out-outline" size={24} color={colores.textoSuave} />
          </Pressable>
        </View>

        {enCurso && (
          <Pressable onPress={() => router.push("/partido/en-juego")}>
            <Tarjeta estilo={styles.destacada}>
              <Text style={styles.etiquetaDestacada}>PARTIDO EN CURSO</Text>
              <Text style={styles.tituloDestacado}>vs {enCurso.rival} · Continuar</Text>
            </Tarjeta>
          </Pressable>
        )}

        <Tarjeta etiqueta="Próximo entrenamiento">
          <Text style={styles.suave}>Sin entrenamientos programados</Text>
        </Tarjeta>

        <Tarjeta etiqueta="Últimos 5 partidos">
          {partidos.length === 0 ? (
            <Text style={styles.suave}>Aún no hay partidos. Crea uno en Marcador.</Text>
          ) : (
            partidos.map((p, i) => (
              <TarjetaPartido
                key={p.id}
                partido={p}
                ultima={i === partidos.length - 1}
                onPress={() => router.push({ pathname: "/partidos/[id]", params: { id: p.id } })}
              />
            ))
          )}
        </Tarjeta>

        <Pressable onPress={() => router.push("/roster")}>
          <Tarjeta etiqueta={`Roster (${activas.length})`}>
            {activas.length === 0 ? (
              <Text style={styles.suave}>Agrega a tus jugadoras para empezar.</Text>
            ) : (
              <View style={styles.circulos}>
                {activas.map((j) => (
                  <View key={j.id} style={[styles.circulo, j.rol === "libero" && styles.circuloLibero]}>
                    <Text style={styles.numero}>{j.numero}</Text>
                  </View>
                ))}
              </View>
            )}
          </Tarjeta>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  contenido: { padding: 16, gap: 12 },
  encabezado: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 },
  equipo: { fontSize: 24, fontWeight: "800", color: colores.texto, flex: 1 },
  destacada: { backgroundColor: colores.acento, borderColor: colores.acento },
  etiquetaDestacada: { fontSize: 11, fontWeight: "700", letterSpacing: 0.6, color: "#c9cdd2" },
  tituloDestacado: { fontSize: 17, fontWeight: "700", color: "#ffffff" },
  suave: { color: colores.textoSuave },
  circulos: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  circulo: { width: 40, height: 40, borderRadius: 20, backgroundColor: colores.borde, alignItems: "center", justifyContent: "center" },
  circuloLibero: { backgroundColor: colores.azulNuestro },
  numero: { fontWeight: "800", color: colores.texto },
});
