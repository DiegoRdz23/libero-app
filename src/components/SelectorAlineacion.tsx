// Cancha para elegir la alineación inicial: arriba la red con las posiciones 4-3-2 y abajo 5-6-1.
import { HojaOpciones } from "@/components/HojaOpciones";
import { colores } from "@/constants/colores";
import { Jugadora } from "@/types/jugadora";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface SelectorAlineacionProps {
  posiciones: (string | null)[]; // 6 ids; el índice 0 es la posición 1
  candidatas: Jugadora[]; // jugadoras que pueden ir en la alineación
  onCambiar: (posiciones: (string | null)[]) => void;
}

// Índices de la alineación en el orden en que se dibujan: fila de la red y fila de atrás
const FILA_RED = [3, 2, 1]; // posiciones 4, 3, 2
const FILA_ATRAS = [4, 5, 0]; // posiciones 5, 6, 1

const QUITAR = "__quitar";

export function SelectorAlineacion({ posiciones, candidatas, onCambiar }: SelectorAlineacionProps) {
  const [editando, setEditando] = useState<number | null>(null);

  const porId = new Map(candidatas.map((j) => [j.id, j]));

  // Al editar una posición se ofrecen las jugadoras que no están ya colocadas en otra
  const libres = candidatas.filter((j) => !posiciones.some((id, i) => id === j.id && i !== editando));

  function elegir(clave: string) {
    if (editando === null) return;
    const nuevas = [...posiciones];
    nuevas[editando] = clave === QUITAR ? null : clave;
    onCambiar(nuevas);
    setEditando(null);
  }

  function casilla(indice: number) {
    const jugadora = posiciones[indice] ? porId.get(posiciones[indice] as string) : undefined;
    return (
      <Pressable
        key={indice}
        onPress={() => setEditando(indice)}
        style={[styles.casilla, jugadora && styles.ocupada]}
        accessibilityRole="button"
        // Por ejemplo "Posición 1: #1 Valeria Treviño" o "Posición 4: vacía"
        accessibilityLabel={`Posición ${indice + 1}: ${jugadora ? `#${jugadora.numero} ${jugadora.nombre}` : "vacía"}`}
        accessibilityHint={jugadora ? "Toca para cambiar a la jugadora" : "Toca para elegir a la jugadora"}
      >
        <Text style={styles.posicion}>{indice + 1}</Text>
        {jugadora ? (
          <>
            <Text style={styles.numero}>#{jugadora.numero}</Text>
            <Text style={styles.nombre} numberOfLines={1}>
              {jugadora.nombre}
            </Text>
          </>
        ) : (
          <Text style={styles.vacia}>Elegir</Text>
        )}
      </Pressable>
    );
  }

  return (
    <View>
      <View style={styles.red}>
        <Text style={styles.redTexto}>RED</Text>
      </View>
      <View style={styles.cancha}>
        <View style={styles.fila}>{FILA_RED.map(casilla)}</View>
        <View style={styles.fila}>{FILA_ATRAS.map(casilla)}</View>
      </View>

      <HojaOpciones
        visible={editando !== null}
        titulo={editando !== null ? `Posición ${editando + 1}` : ""}
        opciones={[
          ...libres.map((j) => ({ clave: j.id, texto: `#${j.numero} ${j.nombre}` })),
          ...(editando !== null && posiciones[editando] ? [{ clave: QUITAR, texto: "Dejar vacía", destacada: true }] : []),
        ]}
        onElegir={elegir}
        onCancelar={() => setEditando(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  red: { height: 22, backgroundColor: colores.acento, borderTopLeftRadius: 10, borderTopRightRadius: 10, alignItems: "center", justifyContent: "center" },
  redTexto: { color: colores.blanco, fontSize: 11, fontWeight: "700", letterSpacing: 2 },
  cancha: { backgroundColor: colores.tarjeta, borderWidth: 1, borderColor: colores.borde, borderBottomLeftRadius: 10, borderBottomRightRadius: 10, padding: 8, gap: 8 },
  fila: { flexDirection: "row", gap: 8 },
  casilla: { flex: 1, height: 92, borderRadius: 10, borderWidth: 1, borderStyle: "dashed", borderColor: colores.textoSuave, alignItems: "center", justifyContent: "center", padding: 4 },
  ocupada: { borderStyle: "solid", borderColor: colores.azulNuestro, backgroundColor: colores.azulSuave },
  posicion: { position: "absolute", top: 4, left: 6, fontSize: 11, color: colores.textoSuave, fontWeight: "700" },
  numero: { fontSize: 20, fontWeight: "800", color: colores.texto },
  nombre: { fontSize: 12, color: colores.textoSuave },
  vacia: { color: colores.textoSuave },
});
