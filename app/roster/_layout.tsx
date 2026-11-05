import { opcionesPila } from "@/constants/navegacion";
import { Stack } from "expo-router";

export default function RosterLayout() {
  return (
    <Stack screenOptions={opcionesPila}>
      <Stack.Screen name="index" options={{ title: "Roster" }} />
      <Stack.Screen name="[id]" options={{ title: "Jugadora" }} />
    </Stack>
  );
}
