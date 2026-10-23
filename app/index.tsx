import { useSesion } from "@/context/SesionContext";
import { Redirect } from "expo-router";

// La ruta raíz lleva a Inicio si hay sesión, o al login si no
export default function Index() {
  const { entrenador } = useSesion();
  return <Redirect href={entrenador ? "/(tabs)/inicio" : "/login"} />;
}
