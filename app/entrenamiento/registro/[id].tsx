// Registro de cómo le fue al equipo en un entrenamiento (pestaña Historial, sección 5.5 del diseño):
// asistencia por jugadora, calificación general del 1 al 5 y una nota libre.
import { Boton } from "@/components/Boton";
import { Campo } from "@/components/Campo";
import { Tarjeta } from "@/components/Tarjeta";
import { colores } from "@/constants/colores";
import { useSesion } from "@/context/SesionContext";
import { etiquetaDia, horaCorta } from "@/entrenamientos/logica";
import { Entrenamiento } from "@/entrenamientos/tipos";
import { etiquetaJugadora } from "@/estadisticas/formato";
import { useEntrenamientos } from "@/hooks/useEntrenamientos";
import { useJugadoras } from "@/hooks/useJugadoras";
import { guardarEntrenamiento } from "@/services/entrenamientos";
import { Jugadora } from "@/types/jugadora";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";

const CALIFICACIONES = [1, 2, 3, 4, 5];

export default function RegistroScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { entrenamientos, cargando } = useEntrenamientos();
  const { jugadoras, cargando: cargandoRoster } = useJugadoras();
  const entrenamiento = entrenamientos.find((e) => e.id === id);

  if (!entrenamiento || cargandoRoster) {
    return cargando || cargandoRoster ? (
      <ActivityIndicator color={colores.acento} style={styles.cargando} />
    ) : (
      <Text style={styles.vacio}>No se encontró el entrenamiento.</Text>
    );
  }

  return <Formulario entrenamiento={entrenamiento} jugadoras={jugadoras} />;
}

function Formulario({ entrenamiento, jugadoras }: { entrenamiento: Entrenamiento; jugadoras: Jugadora[] }) {
  const { entrenador } = useSesion();
  const anterior = entrenamiento.registro;

  // Se pasa lista de las jugadoras activas, más las que ya estaban en un registro anterior aunque hoy estén inactivas
  const convocadas = jugadoras.filter((j) => j.activa || anterior?.convocadas.includes(j.id));
  // Si no hay registro, se propone que todas asistieron y solo se desmarca a quien faltó
  const [presentes, setPresentes] = useState<Set<string>>(() => new Set(anterior?.presentes ?? convocadas.map((j) => j.id)));
  const [calificacion, setCalificacion] = useState(anterior?.calificacion ?? 0);
  const [nota, setNota] = useState(anterior?.nota ?? "");
  const [error, setError] = useState<string | null>(null);

  const fecha = new Date(entrenamiento.fecha);

  function cambiarAsistencia(idJugadora: string, asistio: boolean) {
    const nuevas = new Set(presentes);
    if (asistio) nuevas.add(idJugadora);
    else nuevas.delete(idJugadora);
    setPresentes(nuevas);
  }

  function guardar() {
    if (!entrenador) return;
    if (calificacion < 1 || calificacion > 5) {
      setError("Elige una calificación del 1 al 5.");
      return;
    }
    const ids = convocadas.map((j) => j.id);
    guardarEntrenamiento(entrenador.uid, {
      ...entrenamiento,
      registro: {
        convocadas: ids,
        presentes: ids.filter((idJugadora) => presentes.has(idJugadora)),
        calificacion,
        nota: nota.trim(),
        registradoEn: new Date().toISOString(),
      },
    });
    router.back();
  }

  return (
    // automaticallyAdjustKeyboardInsets (iOS): deja espacio para el teclado y lleva la vista al campo que se edita
    <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <View>
        <Text style={styles.titulo}>{entrenamiento.objetivo}</Text>
        <Text style={styles.suave}>
          {etiquetaDia(fecha, new Date())} · {horaCorta(fecha)}
        </Text>
      </View>

      <Tarjeta etiqueta={`Asistencia (${presentes.size}/${convocadas.length})`}>
        {convocadas.length === 0 && <Text style={styles.suave}>No hay jugadoras activas en el roster.</Text>}
        {convocadas.map((j) => (
          <View key={j.id} style={styles.filaAsistencia}>
            <Text style={styles.nombre}>{etiquetaJugadora(j)}</Text>
            <Switch
              value={presentes.has(j.id)}
              onValueChange={(valor) => cambiarAsistencia(j.id, valor)}
              trackColor={{ true: colores.acento }}
              accessibilityLabel={`Asistencia de ${j.nombre}`}
            />
          </View>
        ))}
      </Tarjeta>

      <Text style={styles.etiqueta}>Calificación general</Text>
      <View style={styles.estrellas}>
        {CALIFICACIONES.map((valor) => (
          <Pressable key={valor} onPress={() => setCalificacion(valor)} hitSlop={6} accessibilityLabel={`${valor} de 5`}>
            <Ionicons name={valor <= calificacion ? "star" : "star-outline"} size={34} color={colores.acento} />
          </Pressable>
        ))}
      </View>

      <Campo etiqueta="Nota" value={nota} onChangeText={setNota} placeholder="Qué salió bien, qué falta trabajar…" multiline />

      {error && <Text style={styles.error}>{error}</Text>}
      <Boton titulo="Guardar registro" onPress={guardar} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  cargando: { marginTop: 32 },
  vacio: { textAlign: "center", color: colores.textoSuave, marginTop: 32 },
  contenido: { padding: 16, gap: 14 },
  titulo: { fontSize: 20, fontWeight: "800", color: colores.texto },
  suave: { color: colores.textoSuave },
  etiqueta: { fontSize: 13, fontWeight: "600", color: colores.textoSuave },
  filaAsistencia: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 2 },
  nombre: { fontSize: 15, color: colores.texto },
  estrellas: { flexDirection: "row", gap: 8, justifyContent: "center" },
  error: { color: colores.peligro },
});
