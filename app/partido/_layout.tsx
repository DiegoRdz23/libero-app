import { colores } from "@/constants/colores";
import { Stack } from "expo-router";

export default function PartidoLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colores.tarjeta },
        headerTintColor: colores.texto,
        contentStyle: { backgroundColor: colores.fondo },
      }}
    >
      <Stack.Screen name="alineacion" options={{ title: "Alineación" }} />
      <Stack.Screen name="en-juego" options={{ title: "Partido" }} />
      <Stack.Screen name="resumen" options={{ title: "Resumen", headerBackVisible: false, gestureEnabled: false }} />
    </Stack>
  );
}
