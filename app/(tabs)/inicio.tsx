// Inicio: centro de operaciones del entrenador ("Pizarra del entrenador", sección 4).
// Responde tres preguntas: ¿qué tiene mi equipo hoy?, ¿cuál es la acción más importante ahora?
// y ¿qué pasó recientemente? Se organiza en bloques de distinta importancia:
// encabezado con estado de sincronización → resumen y acción principal → agenda → actividad → roster.
import { Boton } from "@/components/Boton";
import { FilaAgenda } from "@/components/FilaAgenda";
import { InsigniaEstado, TonoEstado } from "@/components/InsigniaEstado";
import { Metricas } from "@/components/Metricas";
import { Tarjeta } from "@/components/Tarjeta";
import { colores } from "@/constants/colores";
import { espacio, texto } from "@/constants/diseno";
import { usePartido } from "@/context/PartidoContext";
import { useSesion } from "@/context/SesionContext";
import { duracionTotal, etiquetaDia, horaCorta, proximoEntrenamiento } from "@/entrenamientos/logica";
import { resumirTemporada } from "@/estadisticas/calculos";
import { filtrarPorTemporada } from "@/estadisticas/partidos";
import { useEntrenamientos } from "@/hooks/useEntrenamientos";
import { useJugadoras } from "@/hooks/useJugadoras";
import { usePartidos } from "@/hooks/usePartidos";
import { useTiempoCumplido } from "@/hooks/useTiempoCumplido";
import { TipoActividad, TipoSincronizacion, actividadReciente, estadoSincronizacion, primerNombre, saludo } from "@/inicio/logica";
import { sincronizarPendientes } from "@/services/partidos";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Segundos de espera antes de mostrar "Sin conexión", mientras Firestore se conecta al abrir la app
const ESPERA_CONEXION_MS = 4000;
// Cuántos eventos de actividad y cuántos números del roster se muestran
const MAXIMO_ACTIVIDAD = 3;
const MAXIMO_ROSTER = 12;

// Apariencia del estado de sincronización: siempre ícono y texto, además del color
const ESTILO_SINCRONIZACION: Record<TipoSincronizacion, { tono: TonoEstado; icono: keyof typeof Ionicons.glyphMap }> = {
  alDia: { tono: "exito", icono: "cloud-done-outline" },
  pendiente: { tono: "alerta", icono: "cloud-upload-outline" },
  sinConexion: { tono: "peligro", icono: "cloud-offline-outline" },
  conectando: { tono: "neutral", icono: "sync-outline" },
};

// Ícono de cada tipo de actividad (acompaña al texto, que ya dice "Victoria", "Derrota", etc.)
const ICONO_ACTIVIDAD: Record<TipoActividad, { icono: keyof typeof Ionicons.glyphMap; color: string }> = {
  victoria: { icono: "checkmark-circle", color: colores.exito },
  derrota: { icono: "close-circle", color: colores.peligro },
  pendiente: { icono: "cloud-upload-outline", color: colores.amarillo },
  entrenamiento: { icono: "barbell-outline", color: colores.verdeEquipo },
};

export default function InicioScreen() {
  const { entrenador, cerrarSesion } = useSesion();
  const { jugadoras } = useJugadoras();
  const { partido: enCurso } = usePartido();
  const { partidos, enLinea } = usePartidos();
  const { entrenamientos } = useEntrenamientos();
  const esperaCumplida = useTiempoCumplido(ESPERA_CONEXION_MS);
  const uid = entrenador?.uid;
  const ahora = new Date();

  // Cada vez que se entra a Inicio se intentan subir los partidos pendientes
  useFocusEffect(
    useCallback(() => {
      if (uid) sincronizarPendientes(uid);
    }, [uid]),
  );

  // El ícono de salir está junto al nombre del equipo: se confirma para evitar toques accidentales
  function confirmarCierre() {
    Alert.alert("Cerrar sesión", "¿Quieres salir de tu cuenta?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Salir", style: "destructive", onPress: cerrarSesion },
    ]);
  }

  // Datos de cada bloque
  const pendientes = partidos.filter((p) => p.pendiente).length;
  const sincronizacion = estadoSincronizacion(pendientes, enLinea, esperaCumplida);
  const temporada = resumirTemporada(filtrarPorTemporada(partidos, entrenador?.temporadaActivaId ?? ""));
  const proximo = proximoEntrenamiento(entrenamientos, ahora);
  const actividad = actividadReciente(partidos, entrenamientos, MAXIMO_ACTIVIDAD);
  const activas = jugadoras.filter((j) => j.activa);
  const liberos = activas.filter((j) => j.rol === "libero");
  const visibles = activas.slice(0, MAXIMO_ROSTER);
  const ocultas = activas.length - visibles.length;

  return (
    <SafeAreaView style={styles.pantalla} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.contenido}>
        {/* 1. Encabezado: marca, estado de sincronización, saludo y equipo */}
        <View style={styles.bloque}>
          <View style={styles.filaMarca}>
            <View style={styles.marca}>
              <View style={styles.logo}>
                <Text style={styles.letraLogo}>L</Text>
              </View>
              <Text style={styles.nombreMarca}>Líbero</Text>
            </View>
            <View style={styles.filaMarca}>
              <InsigniaEstado texto={sincronizacion.texto} {...ESTILO_SINCRONIZACION[sincronizacion.tipo]} />
              <Pressable onPress={confirmarCierre} hitSlop={12} accessibilityRole="button" accessibilityLabel="Cerrar sesión">
                <Ionicons name="log-out-outline" size={24} color={colores.textoSuave} />
              </Pressable>
            </View>
          </View>
          <Text style={styles.saludo}>
            {saludo(ahora)}
            {entrenador?.nombre ? `, ${primerNombre(entrenador.nombre)}` : ""}
          </Text>
          <Text style={styles.equipo}>{entrenador?.nombreEquipo}</Text>
        </View>

        {/* 2. Resumen de la temporada y acción principal */}
        <View style={styles.bloque}>
          <Tarjeta etiqueta="Esta temporada">
            {temporada.jugados === 0 ? (
              <Text style={styles.suave}>Aún no hay resultados.</Text>
            ) : (
              <Metricas
                metricas={[
                  { valor: temporada.jugados, texto: temporada.jugados === 1 ? "Partido" : "Partidos" },
                  { valor: temporada.ganados, texto: "Ganados", color: colores.exito, icono: "checkmark-circle" },
                  { valor: temporada.perdidos, texto: "Perdidos", color: colores.peligro, icono: "close-circle" },
                ]}
              />
            )}
          </Tarjeta>

          {enCurso ? (
            <Boton titulo={`Continuar partido vs ${enCurso.rival}`} icono="play" onPress={() => router.push("/partido/en-juego")} />
          ) : (
            <Boton
              titulo={temporada.jugados === 0 ? "Crear primer partido" : "Nuevo partido"}
              icono="add-circle-outline"
              onPress={() => router.push("/(tabs)/marcador")}
            />
          )}
        </View>

        {/* 3. Agenda: partido en curso y próximo entrenamiento, como línea de tiempo */}
        <View style={styles.bloque}>
          <Text style={styles.tituloBloque}>Agenda</Text>
          {enCurso || proximo ? (
            <Tarjeta variante="agenda">
              {enCurso && (
                <FilaAgenda
                  icono="radio-button-on"
                  colorIcono={colores.naranjaRival}
                  titulo={`Partido vs ${enCurso.rival}`}
                  insignia={{ texto: "En curso", tono: "alerta", icono: "time-outline" }}
                  accion="Continuar"
                  onPress={() => router.push("/partido/en-juego")}
                  ultima={!proximo}
                />
              )}
              {proximo && (
                <FilaAgenda
                  dia={etiquetaDia(new Date(proximo.fecha), ahora)}
                  hora={horaCorta(new Date(proximo.fecha))}
                  titulo={proximo.objetivo}
                  detalle={`${duracionTotal(proximo)} min · ${activas.length} jugadoras`}
                  accion="Ver"
                  onPress={() => router.push({ pathname: "/entrenamiento/[id]", params: { id: proximo.id } })}
                  ultima
                />
              )}
            </Tarjeta>
          ) : (
            <Tarjeta variante="vacio">
              <Text style={styles.suave}>Aún no hay entrenamientos programados.</Text>
              <Boton
                titulo="Planear entrenamiento"
                variante="secundario"
                icono="calendar-outline"
                onPress={() => router.push({ pathname: "/entrenamiento/[id]", params: { id: "nuevo" } })}
              />
            </Tarjeta>
          )}
        </View>

        {/* 4. Actividad reciente: resultados y entrenamientos registrados */}
        <View style={styles.bloque}>
          <Text style={styles.tituloBloque}>Actividad reciente</Text>
          {actividad.length === 0 ? (
            <Tarjeta variante="vacio">
              <Text style={styles.suave}>Todavía no hay actividad. Aquí aparecerán tus resultados y entrenamientos registrados.</Text>
            </Tarjeta>
          ) : (
            <Tarjeta>
              {actividad.map((a, i) => (
                <FilaAgenda
                  key={`${a.tipo}-${a.id}`}
                  icono={ICONO_ACTIVIDAD[a.tipo].icono}
                  colorIcono={ICONO_ACTIVIDAD[a.tipo].color}
                  titulo={a.titulo}
                  detalle={a.detalle}
                  onPress={() =>
                    a.tipo === "entrenamiento"
                      ? router.push({ pathname: "/entrenamiento/registro/[id]", params: { id: a.id } })
                      : router.push({ pathname: "/partidos/[id]", params: { id: a.id } })
                  }
                  ultima={i === actividad.length - 1}
                />
              ))}
            </Tarjeta>
          )}
        </View>

        {/* 5. Roster resumido: números de las activas; el detalle está en la pantalla de Roster */}
        <View style={styles.bloque}>
          <View style={styles.filaTitulo}>
            <Text style={styles.tituloBloque}>Roster</Text>
            {activas.length > 0 && (
              <Pressable onPress={() => router.push("/roster")} hitSlop={12} accessibilityRole="button" style={styles.enlace}>
                <Text style={styles.textoEnlace}>Ver roster</Text>
                <Ionicons name="chevron-forward" size={16} color={colores.acento} />
              </Pressable>
            )}
          </View>
          {activas.length === 0 ? (
            <Tarjeta variante="vacio">
              <Text style={styles.suave}>Agrega a tus jugadoras para armar alineaciones y llevar estadísticas.</Text>
              <Boton titulo="Agregar jugadoras" variante="secundario" icono="person-add-outline" onPress={() => router.push("/roster")} />
            </Tarjeta>
          ) : (
            <Pressable onPress={() => router.push("/roster")} accessibilityRole="button" accessibilityLabel={`Roster: ${activas.length} jugadoras activas`}>
              <Tarjeta etiqueta={`${activas.length} ${activas.length === 1 ? "jugadora activa" : "jugadoras activas"}`}>
                <View style={styles.circulos}>
                  {visibles.map((j) => (
                    <View key={j.id} style={[styles.circulo, j.rol === "libero" && styles.circuloLibero]}>
                      <Text style={[styles.numero, j.rol === "libero" && styles.numeroLibero]}>{j.numero}</Text>
                    </View>
                  ))}
                  {ocultas > 0 && (
                    <View style={styles.circulo}>
                      <Text style={styles.numero}>+{ocultas}</Text>
                    </View>
                  )}
                </View>
                {/* La líbero se indica con texto además del color del círculo */}
                {liberos.length > 0 && (
                  <Text style={styles.leyenda}>
                    Líbero: {liberos.map((j) => `#${j.numero} ${primerNombre(j.nombre)}`).join(", ")}
                  </Text>
                )}
              </Tarjeta>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  contenido: { padding: espacio.lg, gap: espacio.xl },
  bloque: { gap: espacio.md },
  // Encabezado
  filaMarca: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: espacio.md },
  marca: { flexDirection: "row", alignItems: "center", gap: espacio.sm },
  logo: { width: 28, height: 28, borderRadius: 8, backgroundColor: colores.acento, alignItems: "center", justifyContent: "center" },
  letraLogo: { color: colores.blanco, fontWeight: "800", fontSize: 16 },
  nombreMarca: { fontSize: 16, fontWeight: "800", color: colores.acento },
  saludo: { fontSize: 15, fontWeight: "500", color: colores.textoSuave },
  equipo: { ...texto.tituloPantalla, color: colores.texto, marginTop: -espacio.sm },
  // Bloques
  tituloBloque: { ...texto.tituloBloque, color: colores.texto },
  filaTitulo: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  enlace: { flexDirection: "row", alignItems: "center", gap: 2 },
  textoEnlace: { fontSize: 15, fontWeight: "700", color: colores.acento },
  suave: { color: colores.textoSuave, fontSize: 15 },
  // Roster
  circulos: { flexDirection: "row", flexWrap: "wrap", gap: espacio.sm },
  circulo: { width: 40, height: 40, borderRadius: 20, backgroundColor: colores.fondo, borderWidth: 1, borderColor: colores.borde, alignItems: "center", justifyContent: "center" },
  circuloLibero: { backgroundColor: colores.azulNuestro, borderColor: colores.azulNuestro },
  numero: { fontWeight: "800", color: colores.texto },
  // Número en blanco sobre el azul de la líbero: el texto oscuro no alcanzaría el contraste mínimo
  numeroLibero: { color: colores.blanco },
  leyenda: { fontSize: 13, color: colores.textoSuave },
});
