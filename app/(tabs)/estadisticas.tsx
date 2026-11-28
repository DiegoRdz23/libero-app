// Pestaña Estadísticas (sección 5.3 del diseño): resumen de la temporada, máximas anotadoras,
// lista de partidos y acceso al apartado de rivales.
import { Boton } from "@/components/Boton";
import { Chips } from "@/components/Chips";
import { FilaAgenda } from "@/components/FilaAgenda";
import { FilaDato } from "@/components/FilaDato";
import { Metricas } from "@/components/Metricas";
import { Tarjeta } from "@/components/Tarjeta";
import { TarjetaPartido } from "@/components/TarjetaPartido";
import { colores } from "@/constants/colores";
import { espacio, texto } from "@/constants/diseno";
import { useSesion } from "@/context/SesionContext";
import { resumirTemporada } from "@/estadisticas/calculos";
import { ETIQUETAS_PUNTO, desglose } from "@/estadisticas/formato";
import { filtrarPorTemporada } from "@/estadisticas/partidos";
import { useEtiquetaJugadora } from "@/hooks/useEtiquetaJugadora";
import { usePartidos } from "@/hooks/usePartidos";
import { useTemporadas } from "@/hooks/useTemporadas";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text } from "react-native";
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
          <Tarjeta etiqueta={nombreTemporada} variante="vacio">
            <Text style={styles.suave}>Todavía no hay partidos en esta temporada.</Text>
            <Boton titulo="Nuevo partido" variante="secundario" icono="add-circle-outline" onPress={() => router.push("/(tabs)/marcador")} />
          </Tarjeta>
        ) : (
          <>
            {/* Resumen de la temporada como bloque de métricas: el color acompaña al texto y al ícono */}
            <Tarjeta etiqueta={nombreTemporada}>
              <Metricas
                metricas={[
                  { valor: resumen.jugados, texto: "Jugados" },
                  { valor: resumen.ganados, texto: "Ganados", color: colores.exito, icono: "checkmark-circle" },
                  { valor: resumen.perdidos, texto: "Perdidos", color: colores.peligro, icono: "close-circle" },
                ]}
              />
              <Text style={styles.suaveCentro}>
                Sets ganados {resumen.setsGanados} · perdidos {resumen.setsPerdidos}
              </Text>
            </Tarjeta>

            <Tarjeta etiqueta="Máximos anotadores">
              {anotadoras.length === 0 ? (
                <Text style={styles.suave}>Aún no hay puntos asignados a jugadores.</Text>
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

        {/* Accesos secundarios: rivales (sección 5.4, de todas las temporadas) y gestión de temporadas */}
        <Tarjeta>
          <FilaAgenda
            icono="people-outline"
            titulo="Rivales"
            detalle="Historial contra cada equipo"
            onPress={() => router.push("/rivales")}
          />
          <FilaAgenda
            icono="calendar-outline"
            titulo="Temporadas"
            detalle="Crear y elegir la temporada activa"
            onPress={() => router.push("/temporadas")}
            ultima
          />
        </Tarjeta>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  contenido: { padding: espacio.lg, gap: espacio.lg },
  titulo: { ...texto.tituloPantalla, color: colores.texto },
  cargando: { marginTop: 32 },
  suave: { color: colores.textoSuave, fontSize: 15 },
  suaveCentro: { color: colores.textoSuave, textAlign: "center", fontSize: 13 },
});
