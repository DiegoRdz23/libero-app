// Almacén de partidos del entrenador indicado, conectado a AsyncStorage del teléfono.
import { crearAlmacenPartido } from "@/marcador/almacen";
import AsyncStorage from "@react-native-async-storage/async-storage";

export function almacenDe(uid: string) {
  return crearAlmacenPartido(AsyncStorage, uid);
}
