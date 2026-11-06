// Hoja que sube desde abajo con una lista de opciones para tocar.
// Opcionalmente, las opciones pueden venir agrupadas (por ejemplo, ejercicios por fundamento):
// cada vez que cambia el grupo se muestra su título con su color.
import { colores } from "@/constants/colores";
import { Fragment } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export interface Opcion {
  clave: string;
  texto: string;
  destacada?: boolean; // se muestra con otro estilo (por ejemplo "Sin asignar")
  detalle?: string; // texto corto a la derecha (por ejemplo "8 min")
  grupo?: { titulo: string; color: string }; // las opciones del mismo grupo deben ir juntas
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
          {opciones.map((opcion, i) => {
            // Se muestra el título del grupo en la primera opción de cada grupo
            const nuevoGrupo = opcion.grupo && opcion.grupo.titulo !== opciones[i - 1]?.grupo?.titulo;
            return (
              <Fragment key={opcion.clave}>
                {nuevoGrupo && opcion.grupo && (
                  <View style={[styles.grupo, i > 0 && styles.grupoSeparado]} accessibilityRole="header">
                    <View style={[styles.punto, { backgroundColor: opcion.grupo.color }]} />
                    <Text style={[styles.tituloGrupo, { color: opcion.grupo.color }]}>{opcion.grupo.titulo}</Text>
                  </View>
                )}
                <Pressable
                  onPress={() => onElegir(opcion.clave)}
                  style={({ pressed }) => [styles.opcion, pressed && styles.presionada]}
                  accessibilityRole="button"
                  // El lector de pantalla lee el texto completo, por ejemplo "Pepper en parejas, Calentamiento, 8 min"
                  accessibilityLabel={[opcion.texto, opcion.grupo?.titulo, opcion.detalle].filter(Boolean).join(", ")}
                >
                  <Text style={[styles.texto, opcion.destacada && styles.textoDestacado]}>{opcion.texto}</Text>
                  {opcion.detalle && <Text style={styles.detalle}>{opcion.detalle}</Text>}
                </Pressable>
              </Fragment>
            );
          })}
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
  grupo: { flexDirection: "row", alignItems: "center", gap: 8, paddingTop: 6, paddingBottom: 2 },
  grupoSeparado: { marginTop: 14 },
  punto: { width: 10, height: 10, borderRadius: 5 },
  tituloGrupo: { fontSize: 13, fontWeight: "800", letterSpacing: 0.6, textTransform: "uppercase" },
  opcion: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colores.borde },
  presionada: { backgroundColor: colores.fondo },
  texto: { flex: 1, fontSize: 17, color: colores.texto },
  textoDestacado: { color: colores.textoSuave, fontStyle: "italic" },
  detalle: { fontSize: 14, color: colores.textoSuave },
  cancelar: { alignItems: "center", paddingVertical: 16 },
  cancelarTexto: { fontSize: 16, color: colores.pierde, fontWeight: "600" },
});
