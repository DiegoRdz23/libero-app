// Pestaña Entrenamientos (sección 5.5 del diseño), con dos apartados:
// - Planear: próximos entrenamientos como agenda, alta de uno nuevo y biblioteca de ejercicios.
// - Historial: entrenamientos pasados con asistencia y calificación; al tocarlos se registra cómo le fue al equipo.
// Usa las mismas filas de agenda que Inicio ("Pizarra del entrenador", sección 5.5).
import { Boton } from "@/components/Boton";
import { Chips } from "@/components/Chips";
import { FilaAgenda } from "@/components/FilaAgenda";
import { Tarjeta } from "@/components/Tarjeta";
import { colores } from "@/constants/colores";
import { espacio, texto } from "@/constants/diseno";
import { BIBLIOTECA } from "@/entrenamientos/biblioteca";
import { duracionTotal, etiquetaDia, horaCorta, separarEntrenamientos, textoAsistencia } from "@/entrenamientos/logica";
import { useEntrenamientos } from "@/hooks/useEntrenamientos";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Apartado = "planear" | "historial";

function abrirNuevo() {
  router.push({ pathname: "/entrenamiento/[id]", params: { id: "nuevo" } });
}

export default function EntrenamientosScreen() {
  const { entrenamientos, cargando } = useEntrenamientos();
  const [apartado, setApartado] = useState<Apartado>("planear");
  const ahora = new Date();
  const { proximos, pasados } = separarEntrenamientos(entrenamientos, ahora);

  return (
    <SafeAreaView style={styles.pantalla} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.contenido}>
        <Text style={styles.titulo}>Entrenamientos</Text>
        <Chips<Apartado>
          opciones={[
            { valor: "planear", texto: "Planear" },
            { valor: "historial", texto: `Historial (${pasados.length})` },
          ]}
          seleccion={apartado}
          onCambiar={setApartado}
        />

        {cargando && entrenamientos.length === 0 ? (
          <ActivityIndicator color={colores.acento} style={styles.cargando} />
        ) : apartado === "planear" ? (
          <>
            <Boton titulo="Nuevo entrenamiento" icono="add-circle-outline" onPress={abrirNuevo} />

            <Text style={styles.tituloBloque}>Próximos</Text>
            {proximos.length === 0 ? (
              <Tarjeta variante="vacio">
                <Text style={styles.suave}>Aún no hay entrenamientos programados.</Text>
                <Boton titulo="Planear entrenamiento" variante="secundario" icono="calendar-outline" onPress={abrirNuevo} />
              </Tarjeta>
            ) : (
              <Tarjeta variante="agenda">
                {proximos.map((e, i) => {
                  const fecha = new Date(e.fecha);
                  return (
                    <FilaAgenda
                      key={e.id}
                      dia={etiquetaDia(fecha, ahora)}
                      hora={horaCorta(fecha)}
                      titulo={e.objetivo}
                      detalle={`${duracionTotal(e)} min`}
                      accion="Editar"
                      onPress={() => router.push({ pathname: "/entrenamiento/[id]", params: { id: e.id } })}
                      ultima={i === proximos.length - 1}
                    />
                  );
                })}
              </Tarjeta>
            )}

            <Tarjeta>
              <FilaAgenda
                icono="library-outline"
                titulo="Biblioteca de ejercicios"
                detalle={`${BIBLIOTECA.length} ejercicios por fundamento`}
                onPress={() => router.push("/entrenamiento/biblioteca")}
                ultima
              />
            </Tarjeta>
          </>
        ) : pasados.length === 0 ? (
          <Tarjeta variante="vacio">
            <Text style={styles.suave}>Aquí aparecerán los entrenamientos que ya pasaron, para registrar cómo le fue al equipo.</Text>
            <Boton titulo="Planear entrenamiento" variante="secundario" icono="calendar-outline" onPress={abrirNuevo} />
          </Tarjeta>
        ) : (
          <Tarjeta etiqueta="Entrenamientos pasados">
            {pasados.map((e, i) => {
              const fecha = new Date(e.fecha);
              const registro = e.registro;
              return (
                <FilaAgenda
                  key={e.id}
                  dia={etiquetaDia(fecha, ahora)}
                  hora={horaCorta(fecha)}
                  titulo={e.objetivo}
                  detalle={
                    registro
                      ? `Asistencia ${textoAsistencia(registro)} · calificación ${registro.calificacion} de 5`
                      : undefined
                  }
                  // Sin registro: se avisa con texto e ícono, no solo con color
                  insignia={registro ? undefined : { texto: "Sin registrar", tono: "alerta", icono: "create-outline" }}
                  accion={registro ? "Ver" : "Registrar"}
                  onPress={() => router.push({ pathname: "/entrenamiento/registro/[id]", params: { id: e.id } })}
                  ultima={i === pasados.length - 1}
                />
              );
            })}
          </Tarjeta>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  contenido: { padding: espacio.lg, gap: espacio.lg },
  titulo: { ...texto.tituloPantalla, color: colores.texto },
  tituloBloque: { ...texto.tituloBloque, color: colores.texto },
  cargando: { marginTop: 32 },
  suave: { color: colores.textoSuave, fontSize: 15 },
});
