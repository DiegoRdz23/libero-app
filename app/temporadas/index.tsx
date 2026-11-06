// Gestión de temporadas (sección 5.3 del diseño): el entrenador crea temporadas y marca una como activa.
// Los partidos nuevos se guardan en la temporada activa.
import { Boton } from "@/components/Boton";
import { Campo } from "@/components/Campo";
import { Tarjeta } from "@/components/Tarjeta";
import { colores } from "@/constants/colores";
import { useSesion } from "@/context/SesionContext";
import { nombreSugerido, validarNombreTemporada } from "@/estadisticas/temporadas";
import { useTemporadas } from "@/hooks/useTemporadas";
import { crearTemporada } from "@/services/temporadas";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";

export default function TemporadasScreen() {
  const { entrenador, cambiarTemporadaActiva } = useSesion();
  const { temporadas } = useTemporadas();
  const [nombre, setNombre] = useState("");
  const [activarAlCrear, setActivarAlCrear] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Si no se escribe nada, se usa el nombre sugerido ("Temporada 2027")
  const sugerido = nombreSugerido(temporadas, new Date().getFullYear());
  const activaId = entrenador?.temporadaActivaId;

  function confirmarActivar(id: string, nombreTemporada: string) {
    Alert.alert("Temporada activa", `Los partidos nuevos se guardarán en "${nombreTemporada}".`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Marcar como activa", onPress: () => cambiarTemporadaActiva(id) },
    ]);
  }

  async function crear() {
    if (!entrenador) return;
    const final = nombre.trim() || sugerido;
    const mensaje = validarNombreTemporada(final, temporadas);
    if (mensaje) {
      setError(mensaje);
      return;
    }
    setError(null);
    const id = crearTemporada(entrenador.uid, final);
    if (activarAlCrear) await cambiarTemporadaActiva(id);
    setNombre("");
  }

  return (
    // automaticallyAdjustKeyboardInsets (iOS): deja espacio para el teclado y lleva la vista al campo que se edita
    <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <Tarjeta etiqueta="Tus temporadas">
        {temporadas.map((t, i) => {
          const activa = t.id === activaId;
          return (
            <Pressable
              key={t.id}
              disabled={activa}
              onPress={() => confirmarActivar(t.id, t.nombre)}
              style={({ pressed }) => [styles.fila, i < temporadas.length - 1 && styles.separador, pressed && styles.presionada]}
            >
              <Text style={styles.nombre}>{t.nombre}</Text>
              {activa ? (
                <View style={styles.insignia}>
                  <Text style={styles.textoInsignia}>Activa</Text>
                </View>
              ) : (
                <Text style={styles.accion}>Marcar como activa</Text>
              )}
            </Pressable>
          );
        })}
      </Tarjeta>

      <Tarjeta etiqueta="Nueva temporada">
        <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} placeholder={sugerido} />
        <View style={styles.filaSwitch}>
          <Text style={styles.textoSwitch}>Marcarla como activa</Text>
          <Switch value={activarAlCrear} onValueChange={setActivarAlCrear} trackColor={{ true: colores.acento }} />
        </View>
        {error && <Text style={styles.error}>{error}</Text>}
        <Boton titulo="Crear temporada" onPress={crear} />
      </Tarjeta>

      <View style={styles.nota}>
        <Ionicons name="information-circle-outline" size={18} color={colores.textoSuave} />
        <Text style={styles.textoNota}>Los partidos ya jugados se quedan en la temporada en la que se guardaron.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 16, gap: 12 },
  fila: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 10 },
  separador: { borderBottomWidth: 1, borderBottomColor: colores.borde },
  presionada: { opacity: 0.6 },
  nombre: { fontSize: 16, color: colores.texto, flex: 1 },
  insignia: { backgroundColor: colores.acento, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 },
  textoInsignia: { color: colores.blanco, fontSize: 12, fontWeight: "700" },
  accion: { color: colores.acento, fontSize: 13, fontWeight: "600" },
  filaSwitch: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  textoSwitch: { fontSize: 15, color: colores.texto },
  error: { color: colores.peligro },
  nota: { flexDirection: "row", gap: 6, alignItems: "center", paddingHorizontal: 4 },
  textoNota: { flex: 1, fontSize: 13, color: colores.textoSuave },
});
