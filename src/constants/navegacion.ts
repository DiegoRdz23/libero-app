// Opciones compartidas por las pilas de pantallas (roster, partido, estadísticas, entrenamientos, temporadas).
import { colores } from "@/constants/colores";

export const opcionesPila = {
  headerStyle: { backgroundColor: colores.tarjeta },
  headerTintColor: colores.texto,
  // Desde Expo SDK 58, en iOS 26 el encabezado es transparente por defecto y el contenido queda debajo de él.
  // Se deja opaco para que se vea igual en Android y en iOS.
  headerTransparent: false,
  contentStyle: { backgroundColor: colores.fondo },
};
