// Nombre del equipo en el encabezado de Inicio, con un lápiz para editarlo ahí mismo.
// Se edita en línea (campo + Guardar/Cancelar) porque Alert.prompt solo existe en iOS.
import { Boton } from "@/components/Boton";
import { Campo } from "@/components/Campo";
import { colores } from "@/constants/colores";
import { espacio, texto } from "@/constants/diseno";
import { MAXIMO_NOMBRE_EQUIPO, validarNombreEquipo } from "@/inicio/logica";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface NombreEquipoEditableProps {
  nombre: string;
  onGuardar: (nombre: string) => Promise<void>;
}

export function NombreEquipoEditable({ nombre, onGuardar }: NombreEquipoEditableProps) {
  const [editando, setEditando] = useState(false);
  const [borrador, setBorrador] = useState(nombre);
  const [error, setError] = useState<string | null>(null);

  function abrir() {
    setBorrador(nombre);
    setError(null);
    setEditando(true);
  }

  async function guardar() {
    const mensaje = validarNombreEquipo(borrador);
    if (mensaje) {
      setError(mensaje);
      return;
    }
    await onGuardar(borrador.trim());
    setEditando(false);
  }

  if (!editando) {
    return (
      <View style={styles.fila}>
        <Text style={styles.nombre}>{nombre}</Text>
        <Pressable onPress={abrir} hitSlop={12} accessibilityRole="button" accessibilityLabel="Editar nombre del equipo">
          <Ionicons name="pencil-outline" size={20} color={colores.textoSuave} />
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.formulario}>
      <Campo
        etiqueta="Nombre del equipo"
        value={borrador}
        onChangeText={setBorrador}
        maxLength={MAXIMO_NOMBRE_EQUIPO}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={guardar}
      />
      {error && <Text style={styles.error}>{error}</Text>}
      <View style={styles.botones}>
        <Boton titulo="Cancelar" variante="secundario" onPress={() => setEditando(false)} estilo={styles.boton} />
        <Boton titulo="Guardar" onPress={guardar} estilo={styles.boton} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "center", gap: espacio.sm, marginTop: -espacio.sm },
  nombre: { ...texto.tituloPantalla, color: colores.texto, flexShrink: 1 },
  formulario: { gap: espacio.sm },
  error: { color: colores.peligro },
  botones: { flexDirection: "row", gap: espacio.sm },
  boton: { flex: 1 },
});
