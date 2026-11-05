// Navegación del detalle de partidos guardados (se abre desde Inicio o desde Estadísticas).
import { opcionesPila } from "@/constants/navegacion";
import { Stack } from "expo-router";

export default function PartidosLayout() {
  return (
    <Stack screenOptions={opcionesPila}>
      <Stack.Screen name="[id]" options={{ title: "Partido" }} />
    </Stack>
  );
}
