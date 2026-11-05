// Navegación de la gestión de temporadas (se abre desde Estadísticas).
import { opcionesPila } from "@/constants/navegacion";
import { Stack } from "expo-router";

export default function TemporadasLayout() {
  return (
    <Stack screenOptions={opcionesPila}>
      <Stack.Screen name="index" options={{ title: "Temporadas" }} />
    </Stack>
  );
}
