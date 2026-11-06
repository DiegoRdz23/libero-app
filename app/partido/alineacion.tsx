// Alineación inicial de cada set: las 6 jugadoras en cancha y quién saca.
import { Boton } from "@/components/Boton";
import { Chips } from "@/components/Chips";
import { SelectorAlineacion } from "@/components/SelectorAlineacion";
import { colores } from "@/constants/colores";
import { usePartido } from "@/context/PartidoContext";
import { useJugadoras } from "@/hooks/useJugadoras";
import { esSetDecisivo, saqueInicialSugerido } from "@/marcador/logica";
import { Alineacion, Lado } from "@/marcador/tipos";
import { Redirect, router } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text } from "react-native";

export default function AlineacionScreen() {
  const { partido, estado } = usePartido();
  if (!partido || !estado) return <Redirect href="/(tabs)/marcador" />;
  if (estado.terminado) return <Redirect href="/partido/resumen" />;
  if (!estado.esperandoAlineacion) return <Redirect href="/partido/en-juego" />;

  // La "key" reinicia el formulario si cambia el número de set
  return <FormularioAlineacion key={estado.numeroSet} />;
}

function FormularioAlineacion() {
  const { partido, estado, agregar, deshacer } = usePartido();
  const { jugadoras } = useJugadoras();

  // Pueden ir en la alineación las jugadoras activas que no son líbero
  const candidatas = jugadoras.filter((j) => j.activa && j.rol !== "libero");

  // Desde el segundo set se propone la rotación con la que terminó el set anterior, sin la líbero
  const [posiciones, setPosiciones] = useState<(string | null)[]>(() => {
    if (!estado?.rotacion) return [null, null, null, null, null, null];
    return estado.rotacion.map((id) => (estado.libero && id === estado.libero.liberoId ? estado.libero.reemplazaId : id));
  });

  const sugerido = partido && estado ? saqueInicialSugerido(partido.reglas, estado) : null;
  const [saque, setSaque] = useState<Lado | null>(sugerido);

  if (!partido || !estado) return null;

  const numeroSet = estado.numeroSet + 1;
  const decisivo = esSetDecisivo(partido.reglas, numeroSet);
  // Solo cuentan las jugadoras que siguen activas en el roster
  const validas = posiciones.map((id) => (id && candidatas.some((j) => j.id === id) ? id : null));
  const completa = validas.every((id) => id !== null);

  async function iniciarSet() {
    if (!completa || !saque) return;
    const resultado = await agregar({ tipo: "inicioSet", alineacion: validas as Alineacion, saque });
    if (!resultado.ok) {
      Alert.alert("No se puede iniciar el set", resultado.motivo);
      return;
    }
    router.replace("/partido/en-juego");
  }

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <Text style={styles.titulo}>
        Set {numeroSet}
        {decisivo ? " (decisivo)" : ""} · vs {partido.rival}
      </Text>

      {candidatas.length < 6 ? (
        <>
          <Text style={styles.aviso}>
            Necesitas al menos 6 jugadoras activas (sin contar a la líbero) para armar la alineación. Ahora tienes {candidatas.length}.
          </Text>
          <Boton titulo="Ir al roster" onPress={() => router.push("/roster")} />
        </>
      ) : (
        <>
          <Text style={styles.ayuda}>Toca cada posición para elegir a la jugadora. La posición 1 es la que saca.</Text>
          <SelectorAlineacion posiciones={validas} candidatas={candidatas} onCambiar={setPosiciones} />

          <Text style={styles.etiqueta}>
            ¿Quién saca primero?{sugerido ? "" : numeroSet === 1 ? " (según el sorteo)" : " (nuevo sorteo en el decisivo)"}
          </Text>
          <Chips<Lado>
            opciones={[
              { valor: "nuestro", texto: "Nosotros" },
              { valor: "rival", texto: partido.rival },
            ]}
            seleccion={saque}
            onCambiar={setSaque}
          />

          <Boton titulo={`Iniciar set ${numeroSet}`} onPress={iniciarSet} deshabilitado={!completa || !saque} />
        </>
      )}

      {/* Por si el set anterior se cerró por error: deshacer el último punto lo reabre */}
      {estado.numeroSet > 0 && <Boton titulo="Deshacer último punto" variante="secundario" onPress={deshacer} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 16, gap: 14 },
  titulo: { fontSize: 20, fontWeight: "800", color: colores.texto },
  ayuda: { fontSize: 13, color: colores.textoSuave },
  aviso: { fontSize: 15, color: colores.peligro },
  etiqueta: { fontSize: 13, fontWeight: "600", color: colores.textoSuave },
});
