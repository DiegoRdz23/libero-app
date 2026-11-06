// Contenedor de la app con variantes según su importancia (sección 6.1 de "Pizarra del entrenador"):
// - neutral: información general (la de siempre)
// - principal: bloque destacado, con fondo del acento (por ejemplo, el partido en curso)
// - agenda: bloque de agenda o línea temporal, con una barra de color a la izquierda
// - vacio: estado sin datos, con borde punteado
// - alerta: atención requerida (por ejemplo, datos pendientes de subir), con fondo amarillo suave
// La etiqueta va en formato de oración ("Próximo entrenamiento"), no en mayúsculas.
import { colores } from "@/constants/colores";
import { espacio, radio } from "@/constants/diseno";
import { ReactNode } from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";

export type VarianteTarjeta = "neutral" | "principal" | "agenda" | "vacio" | "alerta";

interface TarjetaProps {
  etiqueta?: string;
  variante?: VarianteTarjeta;
  children: ReactNode;
  estilo?: ViewStyle;
}

export function Tarjeta({ etiqueta, variante = "neutral", children, estilo }: TarjetaProps) {
  return (
    <View style={[styles.tarjeta, estilosVariante[variante], estilo]}>
      {etiqueta && (
        <Text style={[styles.etiqueta, variante === "principal" && styles.etiquetaPrincipal, variante === "alerta" && styles.etiquetaAlerta]}>
          {etiqueta}
        </Text>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: colores.tarjeta,
    borderRadius: radio.tarjeta,
    borderWidth: 1,
    borderColor: colores.borde,
    padding: espacio.lg,
    gap: espacio.sm,
  },
  etiqueta: { fontSize: 14, fontWeight: "700", color: colores.textoSuave },
  etiquetaPrincipal: { color: colores.sobreAcentoSuave },
  // Sobre el fondo amarillo suave, el gris secundario no alcanza el contraste: se usa el texto principal
  etiquetaAlerta: { color: colores.texto },
});

const estilosVariante = StyleSheet.create({
  neutral: {},
  principal: { backgroundColor: colores.acento, borderColor: colores.acento },
  agenda: { borderLeftWidth: 5, borderLeftColor: colores.verdeEquipo },
  vacio: { borderStyle: "dashed", borderColor: colores.textoSuave, backgroundColor: "transparent", alignItems: "flex-start" },
  alerta: { backgroundColor: colores.amarilloSuave, borderColor: colores.amarillo },
});
