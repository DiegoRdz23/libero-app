// Ficha de un ejercicio: fundamento, nivel, objetivo, descripción y material.
import { FilaDato } from "@/components/FilaDato";
import { Tarjeta } from "@/components/Tarjeta";
import { colores } from "@/constants/colores";
import { ETIQUETAS_FUNDAMENTO, ETIQUETAS_NIVEL, buscarEjercicio } from "@/entrenamientos/biblioteca";
import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text } from "react-native";

export default function EjercicioScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const ejercicio = buscarEjercicio(id);

  if (!ejercicio) return <Text style={styles.vacio}>No se encontró el ejercicio.</Text>;

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <Stack.Screen options={{ title: ejercicio.nombre }} />

      <Tarjeta>
        <FilaDato etiqueta="Fundamento" valor={ETIQUETAS_FUNDAMENTO[ejercicio.fundamento]} />
        <FilaDato etiqueta="Nivel" valor={ETIQUETAS_NIVEL[ejercicio.nivel]} />
        <FilaDato etiqueta="Duración sugerida" valor={`${ejercicio.minutosSugeridos} min`} ultima />
      </Tarjeta>

      <Tarjeta etiqueta="Objetivo">
        <Text style={styles.texto}>{ejercicio.objetivo}</Text>
      </Tarjeta>

      <Tarjeta etiqueta="Descripción">
        <Text style={styles.texto}>{ejercicio.descripcion}</Text>
      </Tarjeta>

      <Tarjeta etiqueta="Material">
        <Text style={styles.texto}>{ejercicio.material}</Text>
      </Tarjeta>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 16, gap: 12 },
  vacio: { textAlign: "center", color: colores.textoSuave, marginTop: 32 },
  texto: { fontSize: 15, lineHeight: 22, color: colores.texto },
});
