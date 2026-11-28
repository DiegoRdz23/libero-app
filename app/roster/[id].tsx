// Formulario para dar de alta o editar una jugadora. El id "nueva" indica alta.
import { Boton } from "@/components/Boton";
import { Campo } from "@/components/Campo";
import { Chips } from "@/components/Chips";
import { colores } from "@/constants/colores";
import { useSesion } from "@/context/SesionContext";
import { useJugadoras } from "@/hooks/useJugadoras";
import { validarJugadora } from "@/roster/roster";
import { eliminarJugadora, guardarJugadora } from "@/services/jugadoras";
import { ETIQUETAS_ROL, Jugadora, Rol } from "@/types/jugadora";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Switch, Text, View } from "react-native";

const ROLES = Object.keys(ETIQUETAS_ROL) as Rol[];

export default function JugadoraScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { jugadoras, cargando } = useJugadoras();
  const esNueva = id === "nueva";
  const existente = esNueva ? undefined : jugadoras.find((j) => j.id === id);

  // Al editar, se espera a que llegue la jugadora para llenar el formulario con sus datos
  if (!esNueva && !existente) {
    return cargando ? (
      <ActivityIndicator style={styles.cargando} color={colores.acento} />
    ) : (
      <Text style={styles.vacio}>No se encontró el jugador.</Text>
    );
  }

  return <FormularioJugadora inicial={existente} jugadoras={jugadoras} />;
}

interface FormularioProps {
  inicial?: Jugadora;
  jugadoras: Jugadora[];
}

function FormularioJugadora({ inicial, jugadoras }: FormularioProps) {
  const { entrenador } = useSesion();
  const [nombre, setNombre] = useState(inicial?.nombre ?? "");
  const [numero, setNumero] = useState(inicial ? String(inicial.numero) : "");
  const [rol, setRol] = useState<Rol>(inicial?.rol ?? "receptora");
  const [activa, setActiva] = useState(inicial?.activa ?? true);
  const [error, setError] = useState<string | null>(null);

  async function guardar() {
    if (!entrenador) return;
    const datos = { nombre: nombre.trim(), numero: Number(numero), rol, activa };
    const mensaje = validarJugadora(datos, jugadoras, inicial?.id);
    if (mensaje) {
      setError(mensaje);
      return;
    }
    await guardarJugadora(entrenador.uid, datos, inicial?.id);
    router.back();
  }

  // Pide confirmación antes de borrar: no se puede deshacer
  function confirmarEliminacion() {
    if (!entrenador || !inicial) return;
    const { uid } = entrenador;
    const { id, nombre: nombreActual } = inicial;
    Alert.alert("Eliminar jugador", `¿Eliminar a ${nombreActual}? Sus estadísticas en partidos pasados se conservan.`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: () => {
          eliminarJugadora(uid, id);
          router.back();
        },
      },
    ]);
  }

  return (
    // automaticallyAdjustKeyboardInsets (iOS): deja espacio para el teclado y lleva la vista al campo que se edita
    <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} placeholder="Nombre y apellido" />
      <Campo etiqueta="Número" value={numero} onChangeText={setNumero} keyboardType="number-pad" maxLength={2} placeholder="1 a 99" />

      <Text style={styles.etiqueta}>Rol</Text>
      <Chips<Rol> opciones={ROLES.map((opcion) => ({ valor: opcion, texto: ETIQUETAS_ROL[opcion] }))} seleccion={rol} onCambiar={setRol} />

      <View style={styles.filaSwitch}>
        <Text style={styles.textoSwitch}>Activo</Text>
        <Switch value={activa} onValueChange={setActiva} trackColor={{ true: colores.acento }} />
      </View>

      {error && <Text style={styles.error}>{error}</Text>}
      <Boton titulo="Guardar" onPress={guardar} />
      {/* Solo al editar un jugador que ya existe */}
      {inicial && <Boton titulo="Eliminar jugador" variante="peligro" icono="trash-outline" onPress={confirmarEliminacion} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  cargando: { marginTop: 32 },
  vacio: { textAlign: "center", color: colores.textoSuave, marginTop: 32 },
  contenido: { padding: 16, gap: 16 },
  etiqueta: { fontSize: 13, fontWeight: "600", color: colores.textoSuave },
  filaSwitch: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  textoSwitch: { fontSize: 16, color: colores.texto },
  error: { color: colores.peligro },
});
