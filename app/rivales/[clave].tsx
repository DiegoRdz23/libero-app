// Detalle de un rival: partidos jugados contra él y qué números suyos anotaron más (cuando se capturaron).
import { FilaDato } from "@/components/FilaDato";
import { Tarjeta } from "@/components/Tarjeta";
import { TarjetaPartido } from "@/components/TarjetaPartido";
import { colores } from "@/constants/colores";
import { normalizarRival, resumirRivales } from "@/estadisticas/calculos";
import { ETIQUETAS_PUNTO, desglose } from "@/estadisticas/formato";
import { usePartidos } from "@/hooks/usePartidos";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, ScrollView, StyleSheet, Text } from "react-native";

export default function DetalleRivalScreen() {
  const { clave } = useLocalSearchParams<{ clave: string }>();
  const { partidos, cargando } = usePartidos();
  const rival = resumirRivales(partidos).find((r) => r.clave === clave);

  if (!rival) {
    return cargando ? (
      <ActivityIndicator color={colores.acento} style={styles.cargando} />
    ) : (
      <Text style={styles.vacio}>No se encontró el rival.</Text>
    );
  }

  const contraEl = partidos.filter((p) => normalizarRival(p.rival) === clave);

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <Stack.Screen options={{ title: rival.rival }} />

      <Tarjeta etiqueta="Historial">
        <FilaDato etiqueta="Partidos jugados" valor={rival.jugados} />
        <FilaDato etiqueta="Ganados" valor={rival.ganados} colorValor={colores.exito} />
        <FilaDato etiqueta="Perdidos" valor={rival.perdidos} colorValor={colores.peligro} ultima />
      </Tarjeta>

      <Tarjeta etiqueta="Números que más nos anotaron">
        {rival.numeros.length === 0 ? (
          <Text style={styles.suave}>No se capturaron los números del rival en estos partidos.</Text>
        ) : (
          rival.numeros.map((n, i) => (
            <FilaDato
              key={n.numero}
              etiqueta={`#${n.numero}`}
              valor={`${n.puntos} pts`}
              detalle={desglose(n.tiposPunto, ETIQUETAS_PUNTO)}
              ultima={i === rival.numeros.length - 1}
            />
          ))
        )}
      </Tarjeta>

      <Tarjeta etiqueta="Partidos">
        {contraEl.map((p, i) => (
          <TarjetaPartido
            key={p.id}
            partido={p}
            ultima={i === contraEl.length - 1}
            onPress={() => router.push({ pathname: "/partidos/[id]", params: { id: p.id } })}
          />
        ))}
      </Tarjeta>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 16, gap: 12 },
  cargando: { marginTop: 32 },
  vacio: { textAlign: "center", color: colores.textoSuave, marginTop: 32 },
  suave: { color: colores.textoSuave },
});
