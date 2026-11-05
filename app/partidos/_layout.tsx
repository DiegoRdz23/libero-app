// Navegación del detalle de partidos guardados (se abre desde Inicio o desde Estadísticas).
import { colores } from "@/constants/colores";
import { Stack } from "expo-router";

export default function PartidosLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colores.tarjeta },
        headerTintColor: colores.texto,
        contentStyle: { backgroundColor: colores.fondo },
      }}
    >
      <Stack.Screen name="[id]" options={{ title: "Partido" }} />
    </Stack>
  );
}
