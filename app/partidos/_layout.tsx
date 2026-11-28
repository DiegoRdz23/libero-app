// Navegación del detalle de partidos guardados (se abre desde Inicio o desde Estadísticas)
// y de la captura de partidos ya jugados (se abre desde Marcador).
import { opcionesPila } from "@/constants/navegacion";
import { Stack } from "expo-router";

export default function PartidosLayout() {
  return (
    <Stack screenOptions={opcionesPila}>
      <Stack.Screen name="[id]" options={{ title: "Partido" }} />
      <Stack.Screen name="capturar" options={{ title: "Capturar partido" }} />
    </Stack>
  );
}
