// Instancia única del almacén de partidos, conectada a AsyncStorage del teléfono.
import { crearAlmacenPartido } from "@/marcador/almacen";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const almacenPartido = crearAlmacenPartido(AsyncStorage);
