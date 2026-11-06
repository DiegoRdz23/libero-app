// Pestaña Estadísticas (sección 5.3 del diseño): resumen de la temporada, máximas anotadoras,
// lista de partidos y acceso al apartado de rivales.
import { Chips } from "@/components/Chips";
import { FilaDato } from "@/components/FilaDato";
import { Tarjeta } from "@/components/Tarjeta";
import { TarjetaPartido } from "@/components/TarjetaPartido";
import { colores } from "@/constants/colores";
import { useSesion } from "@/context/SesionContext";
import { resumirTemporada } from "@/estadisticas/calculos";
import { ETIQUETAS_PUNTO, desglose } from "@/estadisticas/formato";
import { filtrarPorTemporada } from "@/estadisticas/partidos";
import { useEtiquetaJugadora } from "@/hooks/useEtiquetaJugadora";
import { usePartidos } from "@/hooks/usePartidos";
import { useTemporadas } from "@/hooks/useTemporadas";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Cuántas anotadoras se muestran en el resumen
const MAXIMAS_ANOTADORAS = 5;

export default function EstadisticasScreen() {
  const { entrenador } = useSesion();
  const { partidos, cargando } = usePartidos();
  const { temporadas } = useTemporadas();
  const etiqueta = useEtiquetaJugadora();

  // Por defecto se ve la temporada activa; si hay varias, se puede cambiar con los chips
  const [temporadaId, setTemporadaId] = useState<string | null>(null);
  const seleccionada = temporadaId ?? entrenador?.temporadaActivaId ?? "";
  const nombreTemporada = temporadas.find((t) => t.id === seleccionada)?.nombre ?? "Temporada actual";

  const deLaTemporada = filtrarPorTemporada(partidos, seleccionada);
  const resumen = resumirTemporada(deLaTemporada);
  const anotadoras = resumen.anotadoras.filter((j) => j.puntos > 0).slice(0, MAXIMAS_ANOTADORAS);

  return (
    <SafeAreaView style={styles.pantalla} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.contenido}>
        <Text style={styles.titulo}>Estadísticas</Text>

        {temporadas.length > 1 && (
          <Chips<string>
            opciones={temporadas.map((t) => ({ valor: t.id, texto: t.nombre }))}
            seleccion={seleccionada}
            onCambiar={setTemporadaId}
          />
        )}

        {cargando && partidos.length === 0 ? (
          <ActivityIndicator color={colores.acento} style={styles.cargando} />
        ) : deLaTemporada.length === 0 ? (
          <Tarjeta etiqueta={nombreTemporada}>
            <Text style={styles.suave}>Todavía no hay partidos en esta temporada. Juega uno en Marcador.</Text>
          </Tarjeta>
        ) : (
          <>
            <Tarjeta etiqueta={nombreTemporada}>
              <View style={styles.cifras}>
                <Cifra valor={resumen.jugados} texto="Jugados" />
                <Cifra valor={resumen.ganados} texto="Ganados" color={colores.exito} />
                <Cifra valor={resumen.perdidos} texto="Perdidos" color={colores.peligro} />
              </View>
              <Text style={styles.suaveCentro}>
                Sets ganados {resumen.setsGanados} · perdidos {resumen.setsPerdidos}
              </Text>
            </Tarjeta>

            <Tarjeta etiqueta="Máximas anotadoras">
              {anotadoras.length === 0 ? (
                <Text style={styles.suave}>Aún no hay puntos asignados a jugadoras.</Text>
              ) : (
                anotadoras.map((j, i) => (
                  <FilaDato
                    key={j.jugadoraId}
                    etiqueta={etiqueta(j)}
                    valor={`${j.puntos} pts`}
                    detalle={desglose(j.tiposPunto, ETIQUETAS_PUNTO)}
                    ultima={i === anotadoras.length - 1}
                  />
                ))
              )}
            </Tarjeta>

            <Tarjeta etiqueta={`Partidos (${deLaTemporada.length})`}>
              {deLaTemporada.map((p, i) => (
                <TarjetaPartido
                  key={p.id}
                  partido={p}
                  ultima={i === deLaTemporada.length - 1}
                  onPress={() => router.push({ pathname: "/partidos/[id]", params: { id: p.id } })}
                />
              ))}
            </Tarjeta>
          </>
        )}

        {/* Apartado de rivales (sección 5.4): incluye partidos de todas las temporadas */}
        <Pressable onPress={() => router.push("/rivales")} style={({ pressed }) => pressed && styles.presionada}>
          <Tarjeta>
            <View style={styles.filaEnlace}>
              <Ionicons name="people-outline" size={20} color={colores.acento} />
              <Text style={styles.enlace}>Rivales</Text>
              <Ionicons name="chevron-forward" size={18} color={colores.textoSuave} />
            </View>
          </Tarjeta>
        </Pressable>

        {/* Crear temporadas y elegir en cuál se guardan los partidos nuevos */}
        <Pressable onPress={() => router.push("/temporadas")} style={({ pressed }) => pressed && styles.presionada}>
          <Tarjeta>
            <View style={styles.filaEnlace}>
              <Ionicons name="calendar-outline" size={20} color={colores.acento} />
              <Text style={styles.enlace}>Temporadas</Text>
              <Ionicons name="chevron-forward" size={18} color={colores.textoSuave} />
            </View>
          </Tarjeta>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

// Número grande con su texto debajo
function Cifra({ valor, texto, color }: { valor: number; texto: string; color?: string }) {
  return (
    <View style={styles.cifra}>
      <Text style={[styles.cifraValor, color ? { color } : null]}>{valor}</Text>
      <Text style={styles.cifraTexto}>{texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  contenido: { padding: 16, gap: 12 },
  titulo: { fontSize: 24, fontWeight: "800", color: colores.texto },
  cargando: { marginTop: 32 },
  suave: { color: colores.textoSuave },
  suaveCentro: { color: colores.textoSuave, textAlign: "center", fontSize: 13 },
  cifras: { flexDirection: "row", justifyContent: "space-around", paddingVertical: 4 },
  cifra: { alignItems: "center" },
  cifraValor: { fontSize: 28, fontWeight: "800", color: colores.texto },
  cifraTexto: { fontSize: 12, color: colores.textoSuave },
  presionada: { opacity: 0.7 },
  filaEnlace: { flexDirection: "row", alignItems: "center", gap: 10 },
  enlace: { flex: 1, fontSize: 16, fontWeight: "600", color: colores.texto },
});
