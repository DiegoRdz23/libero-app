// Detalle de un partido guardado (sección 5.3 del diseño): marcador de cada set, quién anotó,
// errores propios por jugador, cómo anotó el rival y la gráfica de ventaja de cada set.
// En modo competencia muestra el desglose por tipo.
import { Boton } from "@/components/Boton";
import { FilaDato } from "@/components/FilaDato";
import { GraficaVentaja, LeyendaVentaja } from "@/components/GraficaVentaja";
import { Tarjeta } from "@/components/Tarjeta";
import { colores } from "@/constants/colores";
import { useSesion } from "@/context/SesionContext";
import { estadisticasPartido } from "@/estadisticas/calculos";
import { ETIQUETAS_ERROR, ETIQUETAS_PUNTO, desglose } from "@/estadisticas/formato";
import { ventajaPorSet } from "@/estadisticas/ventaja";
import { useEtiquetaJugadora } from "@/hooks/useEtiquetaJugadora";
import { usePartidos } from "@/hooks/usePartidos";
import { eliminarPartido } from "@/services/partidos";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from "react-native";

const formatoFecha = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

export default function DetallePartidoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { entrenador } = useSesion();
  const { partidos, cargando } = usePartidos();
  const etiqueta = useEtiquetaJugadora();
  const partido = partidos.find((p) => p.id === id);

  if (!partido) {
    return cargando ? (
      <ActivityIndicator color={colores.acento} style={styles.cargando} />
    ) : (
      <Text style={styles.vacio}>No se encontró el partido.</Text>
    );
  }

  const estadisticas = estadisticasPartido(partido);
  const { resumen } = partido;
  const competencia = partido.modo === "competencia";
  const anotadoras = estadisticas.jugadoras.filter((j) => j.puntos > 0);
  const conErrores = estadisticas.jugadoras.filter((j) => j.errores > 0).sort((a, b) => b.errores - a.errores);
  const { nuestros, rival } = estadisticas;
  const nombreEquipo = entrenador?.nombreEquipo ?? "Nuestro equipo";
  // Solo los sets terminados que tienen marcador (los partidos capturados de hoja no tienen gráfica)
  const ventajas = ventajaPorSet(partido).filter((_, i) => i < estadisticas.marcadores.length);

  // Pide confirmación antes de borrar: el partido sale también de las estadísticas y no se puede deshacer
  function confirmarEliminacion() {
    if (!entrenador || !partido) return;
    const { uid } = entrenador;
    const { id: partidoId, rival: nombreRival } = partido;
    Alert.alert(
      "Eliminar partido",
      `¿Eliminar el partido contra ${nombreRival}? También se quitará de las estadísticas de la temporada.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            await eliminarPartido(uid, partidoId);
            router.back();
          },
        },
      ],
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <Stack.Screen options={{ title: `vs ${partido.rival}` }} />

      {/* Resultado */}
      <View style={styles.resultado}>
        <Text style={[styles.marcador, { color: resumen.ganado ? colores.exito : colores.peligro }]}>
          {resumen.ganado ? "Ganado" : "Perdido"} {resumen.setsNuestro} – {resumen.setsRival}
        </Text>
        <Text style={styles.fecha}>{formatoFecha.format(new Date(partido.fecha))}</Text>
        <Text style={styles.fecha}>
          Modo {competencia ? "competencia" : "escuela"}
          {partido.pendiente ? " · pendiente de subir" : ""}
        </Text>
      </View>

      <Tarjeta etiqueta="Marcador por set">
        {estadisticas.marcadores.map((m, i) => (
          <FilaDato
            key={i}
            etiqueta={`Set ${i + 1}`}
            valor={`${m.nuestro} – ${m.rival}`}
            colorValor={m.nuestro > m.rival ? colores.exito : colores.peligro}
            ultima={i === estadisticas.marcadores.length - 1}
          />
        ))}
      </Tarjeta>

      {/* Cómo cambió la ventaja punto a punto en cada set */}
      {ventajas.length > 0 && (
        <Tarjeta etiqueta="Ventaja por set">
          <LeyendaVentaja nombreEquipo={nombreEquipo} rival={partido.rival} />
          {ventajas.map((ventaja, i) => (
            <GraficaVentaja
              key={i}
              numeroSet={i + 1}
              ventaja={ventaja}
              marcador={estadisticas.marcadores[i]}
              nombreEquipo={nombreEquipo}
              rival={partido.rival}
            />
          ))}
        </Tarjeta>
      )}

      <Tarjeta etiqueta={`Puntos de ${entrenador?.nombreEquipo ?? "nuestro equipo"} (${nuestros.total})`}>
        {anotadoras.map((j) => (
          <FilaDato
            key={j.jugadoraId}
            etiqueta={etiqueta(j)}
            valor={j.puntos}
            detalle={competencia ? desglose(j.tiposPunto, ETIQUETAS_PUNTO) : undefined}
          />
        ))}
        <FilaDato etiqueta="Por error del rival" valor={nuestros.porErrorRival} />
        <FilaDato etiqueta="Sin asignar" valor={nuestros.sinAsignar} ultima />
      </Tarjeta>

      <Tarjeta etiqueta="Errores propios">
        {conErrores.length === 0 ? (
          <Text style={styles.suave}>No se registraron errores con jugador asignado.</Text>
        ) : (
          conErrores.map((j, i) => (
            <FilaDato
              key={j.jugadoraId}
              etiqueta={etiqueta(j)}
              valor={j.errores}
              colorValor={colores.peligro}
              detalle={competencia ? desglose(j.tiposError, ETIQUETAS_ERROR) : undefined}
              ultima={i === conErrores.length - 1}
            />
          ))
        )}
      </Tarjeta>

      <Tarjeta etiqueta={`Puntos de ${partido.rival} (${rival.total})`}>
        <FilaDato etiqueta="Por mérito del rival" valor={rival.porMerito} />
        <FilaDato etiqueta="Por error nuestro" valor={rival.porErrorNuestro} ultima={rival.porNumero.length === 0} />
        {rival.porNumero.map((n, i) => (
          <FilaDato
            key={n.numero}
            etiqueta={`#${n.numero} del rival`}
            valor={n.puntos}
            detalle={competencia ? desglose(n.tiposPunto, ETIQUETAS_PUNTO) : undefined}
            ultima={i === rival.porNumero.length - 1}
          />
        ))}
      </Tarjeta>

      <Boton titulo="Eliminar partido" variante="peligro" icono="trash-outline" onPress={confirmarEliminacion} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 16, gap: 12 },
  cargando: { marginTop: 32 },
  vacio: { textAlign: "center", color: colores.textoSuave, marginTop: 32 },
  resultado: { alignItems: "center", gap: 2, paddingVertical: 4 },
  marcador: { fontSize: 28, fontWeight: "800" },
  fecha: { fontSize: 13, color: colores.textoSuave },
  suave: { color: colores.textoSuave },
});
