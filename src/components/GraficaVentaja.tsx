// Gráfica de ventaja de un set: la línea sube cuando anota nuestro equipo y baja cuando anota el rival.
// La línea punteada del centro es el empate. Arriba se pinta del color del equipo (azul) y abajo del
// rival (naranja); además del color, el lado se distingue por la posición y por la leyenda con ▲ / ▼.
import { colores } from "@/constants/colores";
import { espacio } from "@/constants/diseno";
import { useState } from "react";
import { LayoutChangeEvent, StyleSheet, Text, View } from "react-native";
import Svg, { ClipPath, Defs, Line, Path, Rect } from "react-native-svg";

// Alto del área de dibujo y margen vertical para que la línea no toque los bordes
const ALTO = 96;
const MARGEN = 6;
// Escala mínima (en puntos de ventaja) para que un set muy parejo no se vea exagerado
const ESCALA_MINIMA = 3;

interface GraficaVentajaProps {
  numeroSet: number;
  ventaja: number[]; // ventaja después de cada punto, empezando en 0 (ver ventajaPorSet)
  marcador: { nuestro: number; rival: number };
  nombreEquipo: string;
  rival: string;
}

export function GraficaVentaja({ numeroSet, ventaja, marcador, nombreEquipo, rival }: GraficaVentajaProps) {
  // El ancho depende de la pantalla: se mide al acomodar la vista
  const [ancho, setAncho] = useState(0);

  const maximaNuestra = Math.max(0, ...ventaja);
  const maximaRival = Math.max(0, ...ventaja.map((v) => -v));
  const escala = Math.max(maximaNuestra, maximaRival, ESCALA_MINIMA);
  const centro = ALTO / 2;

  // Posición de cada punto en el dibujo
  const x = (i: number) => (ventaja.length > 1 ? (i / (ventaja.length - 1)) * ancho : 0);
  const y = (v: number) => centro - (v / escala) * (centro - MARGEN);

  const linea = ventaja.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  // Área entre la línea y el empate, para que las rachas se noten más
  const area = `${linea} L${x(ventaja.length - 1).toFixed(1)},${centro} L0,${centro} Z`;

  const descripcion =
    `Set ${numeroSet}: máxima ventaja de ${nombreEquipo} ${maximaNuestra}, ` +
    `máxima de ${rival} ${maximaRival}, final ${marcador.nuestro} a ${marcador.rival}.`;

  return (
    <View style={styles.contenedor} accessible accessibilityLabel={descripcion}>
      <View style={styles.encabezado}>
        <Text style={styles.titulo}>Set {numeroSet}</Text>
        <Text style={styles.marcador}>
          {marcador.nuestro} – {marcador.rival}
        </Text>
      </View>

      <View style={styles.dibujo} onLayout={(e: LayoutChangeEvent) => setAncho(e.nativeEvent.layout.width)}>
        {ancho > 0 && (
          <Svg width={ancho} height={ALTO}>
            <Defs>
              {/* Mitad de arriba (ventaja nuestra) y mitad de abajo (ventaja del rival) */}
              <ClipPath id={`arriba-${numeroSet}`}>
                <Rect x={0} y={0} width={ancho} height={centro} />
              </ClipPath>
              <ClipPath id={`abajo-${numeroSet}`}>
                <Rect x={0} y={centro} width={ancho} height={centro} />
              </ClipPath>
            </Defs>

            {/* Empate */}
            <Line x1={0} y1={centro} x2={ancho} y2={centro} stroke={colores.textoSuave} strokeWidth={1} strokeDasharray="4 4" opacity={0.6} />

            {/* La misma línea dos veces, recortada a cada mitad con su color */}
            <Path d={area} fill={colores.azulNuestro} opacity={0.15} clipPath={`url(#arriba-${numeroSet})`} />
            <Path d={area} fill={colores.naranjaRival} opacity={0.15} clipPath={`url(#abajo-${numeroSet})`} />
            <Path
              d={linea}
              fill="none"
              stroke={colores.azulNuestro}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              clipPath={`url(#arriba-${numeroSet})`}
            />
            <Path
              d={linea}
              fill="none"
              stroke={colores.naranjaRival}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              clipPath={`url(#abajo-${numeroSet})`}
            />
          </Svg>
        )}
      </View>

      {/* Ventaja máxima de cada equipo, con texto para no depender solo del color */}
      <View style={styles.pie}>
        <Text style={styles.dato}>
          <Text style={{ color: colores.azulNuestro }}>▲ </Text>
          Máx. {nombreEquipo}: +{maximaNuestra}
        </Text>
        <Text style={styles.dato}>
          <Text style={{ color: colores.naranjaRival }}>▼ </Text>
          Máx. {rival}: +{maximaRival}
        </Text>
      </View>
    </View>
  );
}

// Explica cómo leer las gráficas; se muestra una sola vez arriba de todas
export function LeyendaVentaja({ nombreEquipo, rival }: { nombreEquipo: string; rival: string }) {
  return (
    <Text style={styles.leyenda}>
      La línea sube cuando anota <Text style={styles.leyendaFuerte}>{nombreEquipo}</Text> y baja cuando anota{" "}
      <Text style={styles.leyendaFuerte}>{rival}</Text>. La línea punteada es el empate.
    </Text>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: espacio.xs },
  encabezado: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  titulo: { fontSize: 15, fontWeight: "700", color: colores.texto },
  marcador: { fontSize: 15, fontWeight: "700", color: colores.texto },
  dibujo: { height: ALTO, width: "100%" },
  pie: { flexDirection: "row", justifyContent: "space-between", gap: espacio.sm },
  dato: { fontSize: 13, color: colores.textoSuave, flexShrink: 1 },
  leyenda: { fontSize: 13, color: colores.textoSuave },
  leyendaFuerte: { fontWeight: "700", color: colores.texto },
});
