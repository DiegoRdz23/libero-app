// Pestaña Entrenamientos (sección 5.5 del diseño), con dos apartados:
// - Planear: próximos entrenamientos, alta de uno nuevo y biblioteca de ejercicios.
// - Historial: entrenamientos pasados con asistencia y calificación; al tocarlos se registra cómo le fue al equipo.
import { Boton } from "@/components/Boton";
import { Chips } from "@/components/Chips";
import { Tarjeta } from "@/components/Tarjeta";
import { colores } from "@/constants/colores";
import { BIBLIOTECA } from "@/entrenamientos/biblioteca";
import { duracionTotal, etiquetaDia, horaCorta, separarEntrenamientos, textoAsistencia } from "@/entrenamientos/logica";
import { Entrenamiento } from "@/entrenamientos/tipos";
import { useEntrenamientos } from "@/hooks/useEntrenamientos";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Apartado = "planear" | "historial";

export default function EntrenamientosScreen() {
  const { entrenamientos, cargando } = useEntrenamientos();
  const [apartado, setApartado] = useState<Apartado>("planear");
  const ahora = new Date();
  const { proximos, pasados } = separarEntrenamientos(entrenamientos, ahora);

  return (
    <SafeAreaView style={styles.pantalla} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.contenido}>
        <Text style={styles.titulo}>Entrenamientos</Text>
        <Chips<Apartado>
          opciones={[
            { valor: "planear", texto: "Planear" },
            { valor: "historial", texto: `Historial (${pasados.length})` },
          ]}
          seleccion={apartado}
          onCambiar={setApartado}
        />

        {cargando && entrenamientos.length === 0 ? (
          <ActivityIndicator color={colores.acento} style={styles.cargando} />
        ) : apartado === "planear" ? (
          <>
            <Boton titulo="Nuevo entrenamiento" onPress={() => router.push({ pathname: "/entrenamiento/[id]", params: { id: "nuevo" } })} />

            <Tarjeta etiqueta={`Próximos (${proximos.length})`}>
              {proximos.length === 0 ? (
                <Text style={styles.suave}>No hay entrenamientos programados.</Text>
              ) : (
                proximos.map((e, i) => (
                  <FilaEntrenamiento
                    key={e.id}
                    entrenamiento={e}
                    ahora={ahora}
                    detalle={`${duracionTotal(e)} min`}
                    ultima={i === proximos.length - 1}
                    onPress={() => router.push({ pathname: "/entrenamiento/[id]", params: { id: e.id } })}
                  />
                ))
              )}
            </Tarjeta>

            <Pressable onPress={() => router.push("/entrenamiento/biblioteca")} style={({ pressed }) => pressed && styles.presionada}>
              <Tarjeta>
                <View style={styles.filaEnlace}>
                  <Ionicons name="library-outline" size={20} color={colores.acento} />
                  <Text style={styles.enlace}>Biblioteca de ejercicios ({BIBLIOTECA.length})</Text>
                  <Ionicons name="chevron-forward" size={18} color={colores.textoSuave} />
                </View>
              </Tarjeta>
            </Pressable>
          </>
        ) : (
          <Tarjeta etiqueta="Entrenamientos pasados">
            {pasados.length === 0 ? (
              <Text style={styles.suave}>Aquí aparecerán los entrenamientos que ya pasaron.</Text>
            ) : (
              pasados.map((e, i) => (
                <FilaEntrenamiento
                  key={e.id}
                  entrenamiento={e}
                  ahora={ahora}
                  detalle={
                    e.registro
                      ? `Asistencia ${textoAsistencia(e.registro)} · ${"★".repeat(e.registro.calificacion)}${"☆".repeat(5 - e.registro.calificacion)}`
                      : "Sin registrar · toca para registrar cómo le fue al equipo"
                  }
                  ultima={i === pasados.length - 1}
                  onPress={() => router.push({ pathname: "/entrenamiento/registro/[id]", params: { id: e.id } })}
                />
              ))
            )}
          </Tarjeta>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

interface FilaEntrenamientoProps {
  entrenamiento: Entrenamiento;
  ahora: Date;
  detalle: string;
  ultima: boolean;
  onPress: () => void;
}

function FilaEntrenamiento({ entrenamiento, ahora, detalle, ultima, onPress }: FilaEntrenamientoProps) {
  const fecha = new Date(entrenamiento.fecha);
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.fila, !ultima && styles.separador, pressed && styles.presionada]}>
      <View style={styles.datos}>
        <Text style={styles.cuando}>
          {etiquetaDia(fecha, ahora)} · {horaCorta(fecha)}
        </Text>
        <Text style={styles.objetivo} numberOfLines={1}>
          {entrenamiento.objetivo}
        </Text>
        <Text style={styles.suaveChico}>{detalle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={colores.textoSuave} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  contenido: { padding: 16, gap: 12 },
  titulo: { fontSize: 24, fontWeight: "800", color: colores.texto },
  cargando: { marginTop: 32 },
  suave: { color: colores.textoSuave },
  suaveChico: { color: colores.textoSuave, fontSize: 12 },
  presionada: { opacity: 0.7 },
  filaEnlace: { flexDirection: "row", alignItems: "center", gap: 10 },
  enlace: { flex: 1, fontSize: 16, fontWeight: "600", color: colores.texto },
  fila: { flexDirection: "row", alignItems: "center", paddingVertical: 8, gap: 6 },
  separador: { borderBottomWidth: 1, borderBottomColor: colores.borde },
  datos: { flex: 1, gap: 1 },
  cuando: { fontSize: 13, fontWeight: "700", color: colores.acento },
  objetivo: { fontSize: 15, color: colores.texto, fontWeight: "500" },
});
