import { colores } from "@/constants/colores";
import { Stack } from "expo-router";

export default function RosterLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colores.tarjeta },
        headerTintColor: colores.texto,
        contentStyle: { backgroundColor: colores.fondo },
      }}
    >
      <Stack.Screen name="index" options={{ title: "Roster" }} />
      <Stack.Screen name="[id]" options={{ title: "Jugadora" }} />
    </Stack>
  );
}
