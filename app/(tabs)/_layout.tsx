// Barra inferior con las cuatro secciones de la app.
import { colores } from "@/constants/colores";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import type { ColorValue } from "react-native";

// Ícono de una pestaña. Con el API estricto de tipos de React Native 0.88 (Expo SDK 58),
// la barra pasa el color como ColorValue, que también puede ser null o un número, e Ionicons solo
// acepta texto o colores nativos. Nuestros colores siempre son texto ("#3f4a55"), así que los otros
// casos se dejan sin color.
function iconoPestana(nombre: keyof typeof Ionicons.glyphMap) {
  return function Icono({ color, size }: { color: ColorValue; size: number }) {
    const colorIcono = color === null || typeof color === "number" ? undefined : color;
    return <Ionicons name={nombre} color={colorIcono} size={size} />;
  };
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colores.acento,
        tabBarInactiveTintColor: colores.textoSuave,
        tabBarStyle: { backgroundColor: colores.tarjeta, borderTopColor: colores.borde },
        sceneStyle: { backgroundColor: colores.fondo },
      }}
    >
      <Tabs.Screen
        name="inicio"
        options={{
          title: "Inicio",
          tabBarIcon: iconoPestana("home-outline"),
        }}
      />
      <Tabs.Screen
        name="marcador"
        options={{
          title: "Marcador",
          tabBarIcon: iconoPestana("stopwatch-outline"),
        }}
      />
      <Tabs.Screen
        name="estadisticas"
        options={{
          title: "Estadísticas",
          tabBarIcon: iconoPestana("stats-chart-outline"),
        }}
      />
      <Tabs.Screen
        name="entrenamientos"
        options={{
          title: "Entrenamientos",
          tabBarIcon: iconoPestana("barbell-outline"),
        }}
      />
    </Tabs>
  );
}
