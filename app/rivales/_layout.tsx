// Navegación del apartado de rivales (sección 5.4 del diseño).
import { colores } from "@/constants/colores";
import { Stack } from "expo-router";

export default function RivalesLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colores.tarjeta },
        headerTintColor: colores.texto,
        contentStyle: { backgroundColor: colores.fondo },
      }}
    >
      <Stack.Screen name="index" options={{ title: "Rivales" }} />
      <Stack.Screen name="[clave]" options={{ title: "Rival" }} />
    </Stack>
  );
}
