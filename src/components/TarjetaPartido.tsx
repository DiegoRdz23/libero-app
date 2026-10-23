// Fila con el resultado de un partido: rival, G/P con sets y fecha corta.
import { colores } from "@/constants/colores";
import { PartidoGuardado } from "@/services/partidos";
import { StyleSheet, Text, View } from "react-native";

const formatoFecha = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short" });

export function TarjetaPartido({ partido, ultima }: { partido: PartidoGuardado; ultima?: boolean }) {
  const { resumen } = partido;
  const resultado = resumen.ganado
    ? `G ${resumen.setsNuestro}-${resumen.setsRival}`
    : `P ${resumen.setsNuestro}-${resumen.setsRival}`;

  return (
    <View style={[styles.fila, !ultima && styles.separador]}>
      <View style={styles.datos}>
        <Text style={styles.rival}>vs {partido.rival}</Text>
        <Text style={styles.fecha}>{formatoFecha.format(new Date(partido.fecha))}</Text>
      </View>
      <Text style={[styles.resultado, { color: resumen.ganado ? colores.gana : colores.pierde }]}>{resultado}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "center", paddingVertical: 8 },
  separador: { borderBottomWidth: 1, borderBottomColor: colores.borde },
  datos: { flex: 1 },
  rival: { fontSize: 15, color: colores.texto, fontWeight: "500" },
  fecha: { fontSize: 12, color: colores.textoSuave },
  resultado: { fontSize: 15, fontWeight: "800" },
});
