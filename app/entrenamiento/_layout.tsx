// Navegación de Entrenamientos: editor, registro de cómo le fue al equipo y biblioteca de ejercicios.
import { colores } from "@/constants/colores";
import { Stack } from "expo-router";

export default function EntrenamientoLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colores.tarjeta },
        headerTintColor: colores.texto,
        contentStyle: { backgroundColor: colores.fondo },
      }}
    >
      <Stack.Screen name="[id]" options={{ title: "Entrenamiento" }} />
      <Stack.Screen name="registro/[id]" options={{ title: "¿Cómo le fue al equipo?" }} />
      <Stack.Screen name="biblioteca" options={{ title: "Biblioteca de ejercicios" }} />
      <Stack.Screen name="ejercicio/[id]" options={{ title: "Ejercicio" }} />
    </Stack>
  );
}
