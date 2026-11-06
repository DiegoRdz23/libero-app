// Inicio (dashboard): partido en curso, próximo entrenamiento, últimos 5 partidos y roster.
import { Boton } from "@/components/Boton";
import { Tarjeta } from "@/components/Tarjeta";
import { TarjetaPartido } from "@/components/TarjetaPartido";
import { colores } from "@/constants/colores";
import { usePartido } from "@/context/PartidoContext";
import { useSesion } from "@/context/SesionContext";
import { duracionTotal, etiquetaDia, horaCorta, proximoEntrenamiento } from "@/entrenamientos/logica";
import { useEntrenamientos } from "@/hooks/useEntrenamientos";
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
  const { entrenamientos } = useEntrenamientos();
  const proximo = proximoEntrenamiento(entrenamientos, new Date());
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

        {/* Acción principal: continuar el partido en curso o empezar uno nuevo */}
        {enCurso ? (
          <Pressable
            onPress={() => router.push("/partido/en-juego")}
            accessibilityRole="button"
            accessibilityLabel={`Partido en curso contra ${enCurso.rival}. Continuar`}
          >
            <Tarjeta estilo={styles.destacada}>
              <Text style={styles.etiquetaDestacada}>PARTIDO EN CURSO</Text>
              <Text style={styles.tituloDestacado}>vs {enCurso.rival} · Continuar</Text>
            </Tarjeta>
          </Pressable>
        ) : (
          <Boton titulo="Nuevo partido" onPress={() => router.push("/(tabs)/marcador")} />
        )}

        {/* Próximo entrenamiento: "Hoy", "Mañana" o la fecha, con hora, objetivo y duración */}
        {proximo ? (
          <Pressable onPress={() => router.push({ pathname: "/entrenamiento/[id]", params: { id: proximo.id } })}>
            <Tarjeta etiqueta="Próximo entrenamiento">
              <Text style={styles.cuando}>
                {etiquetaDia(new Date(proximo.fecha), new Date())} · {horaCorta(new Date(proximo.fecha))}
              </Text>
              <Text style={styles.objetivo}>{proximo.objetivo}</Text>
              <Text style={styles.suave}>{duracionTotal(proximo)} min</Text>
            </Tarjeta>
          </Pressable>
        ) : (
          <Pressable onPress={() => router.push({ pathname: "/entrenamiento/[id]", params: { id: "nuevo" } })}>
            <Tarjeta etiqueta="Próximo entrenamiento">
              <Text style={styles.suave}>Sin entrenamientos programados.</Text>
              <Text style={styles.accion}>+ Planear uno</Text>
            </Tarjeta>
          </Pressable>
        )}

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
                    <Text style={[styles.numero, j.rol === "libero" && styles.numeroLibero]}>{j.numero}</Text>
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
  etiquetaDestacada: { fontSize: 11, fontWeight: "700", letterSpacing: 0.6, color: colores.sobreAcentoSuave },
  tituloDestacado: { fontSize: 17, fontWeight: "700", color: colores.blanco },
  suave: { color: colores.textoSuave },
  cuando: { fontSize: 13, fontWeight: "700", color: colores.acento },
  objetivo: { fontSize: 17, fontWeight: "700", color: colores.texto },
  accion: { color: colores.acento, fontWeight: "600" },
  circulos: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  circulo: { width: 40, height: 40, borderRadius: 20, backgroundColor: colores.borde, alignItems: "center", justifyContent: "center" },
  circuloLibero: { backgroundColor: colores.azulNuestro },
  numero: { fontWeight: "800", color: colores.texto },
  // Número en blanco sobre el azul de la líbero: el texto oscuro no alcanzaría el contraste mínimo
  numeroLibero: { color: colores.blanco },
});
