// Hoja que sube desde abajo con una lista de opciones para tocar.
import { colores } from "@/constants/colores";
import { Modal, Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export interface Opcion {
  clave: string;
  texto: string;
  destacada?: boolean; // se muestra con otro estilo (por ejemplo "Sin asignar")
}

interface HojaOpcionesProps {
  visible: boolean;
  titulo: string;
  opciones: Opcion[];
  onElegir: (clave: string) => void;
  onCancelar: () => void;
}

export function HojaOpciones({ visible, titulo, opciones, onElegir, onCancelar }: HojaOpcionesProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancelar}>
      <Pressable style={styles.fondo} onPress={onCancelar} />
      <SafeAreaView edges={["bottom"]} style={styles.hoja}>
        <Text style={styles.titulo}>{titulo}</Text>
        <ScrollView style={styles.lista}>
          {opciones.map((opcion) => (
            <Pressable
              key={opcion.clave}
              onPress={() => onElegir(opcion.clave)}
              style={({ pressed }) => [styles.opcion, pressed && styles.presionada]}
            >
              <Text style={[styles.texto, opcion.destacada && styles.textoDestacado]}>{opcion.texto}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <Pressable onPress={onCancelar} style={styles.cancelar}>
          <Text style={styles.cancelarTexto}>Cancelar</Text>
        </Pressable>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)" },
  hoja: {
    backgroundColor: colores.tarjeta,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    paddingHorizontal: 16,
    paddingTop: 16,
    maxHeight: "75%",
  },
  titulo: { fontSize: 12, fontWeight: "700", letterSpacing: 0.6, textTransform: "uppercase", color: colores.textoSuave, marginBottom: 8 },
  lista: { flexGrow: 0 },
  opcion: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colores.borde },
  presionada: { backgroundColor: colores.fondo },
  texto: { fontSize: 17, color: colores.texto },
  textoDestacado: { color: colores.textoSuave, fontStyle: "italic" },
  cancelar: { alignItems: "center", paddingVertical: 16 },
  cancelarTexto: { fontSize: 16, color: colores.pierde, fontWeight: "600" },
});
