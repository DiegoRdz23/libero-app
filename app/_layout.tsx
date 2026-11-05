// Navegación raíz: muestra el login o la app según haya sesión iniciada.
import { colores } from "@/constants/colores";
import { PartidoProvider } from "@/context/PartidoContext";
import { SesionProvider, useSesion } from "@/context/SesionContext";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import "@/config/firebase";

function NavegadorRaiz() {
  const { entrenador, cargando } = useSesion();

  if (cargando) {
    return (
      <View style={styles.cargando}>
        <ActivityIndicator size="large" color={colores.acento} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        headerStyle: { backgroundColor: colores.tarjeta },
        headerTintColor: colores.texto,
        contentStyle: { backgroundColor: colores.fondo },
      }}
    >
      {/* Rutas que requieren sesión */}
      <Stack.Protected guard={!!entrenador}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="roster" />
        <Stack.Screen name="partido" />
        <Stack.Screen name="partidos" />
        <Stack.Screen name="rivales" />
        <Stack.Screen name="entrenamiento" />
        <Stack.Screen name="temporadas" />
      </Stack.Protected>

      {/* Solo sin sesión */}
      <Stack.Protected guard={!entrenador}>
        <Stack.Screen name="login" />
      </Stack.Protected>

      <Stack.Screen name="index" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SesionProvider>
      <PartidoProvider>
        <NavegadorRaiz />
        <StatusBar style="dark" />
      </PartidoProvider>
    </SesionProvider>
  );
}

const styles = StyleSheet.create({
  cargando: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colores.fondo },
});
