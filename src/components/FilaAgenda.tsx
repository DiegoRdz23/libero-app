// Fila de agenda o actividad (sección 6.4 de "Pizarra del entrenador"): a la izquierda la hora o un ícono,
// en medio el título y el detalle, y a la derecha una acción opcional. Se usa en Inicio y en Entrenamientos
// para que los eventos se lean como una línea de tiempo y no como tarjetas sueltas.
import { InsigniaEstado, TonoEstado } from "@/components/InsigniaEstado";
import { colores } from "@/constants/colores";
import { ALTURA_TACTIL, espacio } from "@/constants/diseno";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface FilaAgendaProps {
  // Columna izquierda: o una hora (con el día arriba), o un ícono
  dia?: string; // "Hoy", "Mañana", "jue 12 nov"
  hora?: string; // "18:00"
  icono?: keyof typeof Ionicons.glyphMap;
  colorIcono?: string;
  titulo: string;
  detalle?: string;
  insignia?: { texto: string; tono: TonoEstado; icono: keyof typeof Ionicons.glyphMap };
  accion?: string; // texto corto a la derecha, por ejemplo "Continuar"
  onPress?: () => void;
  ultima?: boolean; // la última fila no lleva separador
}

export function FilaAgenda({ dia, hora, icono, colorIcono, titulo, detalle, insignia, accion, onPress, ultima }: FilaAgendaProps) {
  // El lector de pantalla lee la fila completa de una vez
  const etiquetaAccesible = [dia, hora, titulo, detalle, insignia?.texto, accion].filter(Boolean).join(", ");

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.fila, !ultima && styles.separador, pressed && styles.presionada]}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={etiquetaAccesible}
    >
      <View style={styles.columna}>
        {icono ? (
          <Ionicons name={icono} size={22} color={colorIcono ?? colores.acento} />
        ) : (
          <>
            {dia && <Text style={styles.dia}>{dia}</Text>}
            {hora && <Text style={styles.hora}>{hora}</Text>}
          </>
        )}
      </View>

      <View style={styles.contenido}>
        <Text style={styles.titulo}>{titulo}</Text>
        {detalle && <Text style={styles.detalle}>{detalle}</Text>}
        {insignia && <InsigniaEstado {...insignia} />}
      </View>

      {onPress && (
        <View style={styles.accion}>
          {accion && <Text style={styles.textoAccion}>{accion}</Text>}
          <Ionicons name="chevron-forward" size={16} color={colores.textoSuave} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "center", gap: espacio.md, paddingVertical: espacio.md, minHeight: ALTURA_TACTIL },
  separador: { borderBottomWidth: 1, borderBottomColor: colores.borde },
  presionada: { opacity: 0.6 },
  columna: { width: 64, alignItems: "flex-start" },
  dia: { fontSize: 12, fontWeight: "600", color: colores.textoSuave },
  hora: { fontSize: 17, fontWeight: "800", color: colores.acento },
  contenido: { flex: 1, gap: 3 },
  titulo: { fontSize: 16, fontWeight: "600", color: colores.texto },
  detalle: { fontSize: 13, color: colores.textoSuave },
  accion: { flexDirection: "row", alignItems: "center", gap: 2 },
  textoAccion: { fontSize: 14, fontWeight: "700", color: colores.acento },
});
