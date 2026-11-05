// Navegación de la gestión de temporadas (se abre desde Estadísticas).
import { colores } from "@/constants/colores";
import { Stack } from "expo-router";

export default function TemporadasLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colores.tarjeta },
        headerTintColor: colores.texto,
        contentStyle: { backgroundColor: colores.fondo },
      }}
    >
      <Stack.Screen name="index" options={{ title: "Temporadas" }} />
    </Stack>
  );
}
