import { opcionesPila } from "@/constants/navegacion";
import { Stack } from "expo-router";

export default function PartidoLayout() {
  return (
    <Stack screenOptions={opcionesPila}>
      <Stack.Screen name="alineacion" options={{ title: "Alineación" }} />
      <Stack.Screen name="en-juego" options={{ title: "Partido" }} />
      <Stack.Screen name="resumen" options={{ title: "Resumen", headerBackVisible: false, gestureEnabled: false }} />
    </Stack>
  );
}
