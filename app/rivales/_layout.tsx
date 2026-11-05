// Navegación del apartado de rivales (sección 5.4 del diseño).
import { opcionesPila } from "@/constants/navegacion";
import { Stack } from "expo-router";

export default function RivalesLayout() {
  return (
    <Stack screenOptions={opcionesPila}>
      <Stack.Screen name="index" options={{ title: "Rivales" }} />
      <Stack.Screen name="[clave]" options={{ title: "Rival" }} />
    </Stack>
  );
}
