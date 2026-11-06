// Pantalla de acceso: iniciar sesión o crear la cuenta del entrenador con el nombre de su equipo.
import { Boton } from "@/components/Boton";
import { Campo } from "@/components/Campo";
import { Marca } from "@/components/Marca";
import { colores } from "@/constants/colores";
import { useSesion } from "@/context/SesionContext";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Modo = "entrar" | "crear";

export default function LoginScreen() {
  const { iniciarSesion, crearCuenta, error } = useSesion();
  const [modo, setModo] = useState<Modo>("entrar");
  const [nombre, setNombre] = useState("");
  const [nombreEquipo, setNombreEquipo] = useState("");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [errorLocal, setErrorLocal] = useState<string | null>(null);

  async function enviar() {
    setErrorLocal(null);
    if (!correo.trim() || !contrasena) {
      setErrorLocal("Escribe tu correo y tu contraseña.");
      return;
    }
    if (modo === "crear") {
      if (!nombre.trim() || !nombreEquipo.trim()) {
        setErrorLocal("Escribe tu nombre y el nombre de tu equipo.");
        return;
      }
      if (contrasena.length < 6) {
        setErrorLocal("La contraseña debe tener al menos 6 caracteres.");
        return;
      }
    }

    setEnviando(true);
    if (modo === "entrar") {
      await iniciarSesion(correo, contrasena);
    } else {
      await crearCuenta({ nombre, nombreEquipo, correo, contrasena });
    }
    setEnviando(false);
  }

  const mensaje = errorLocal ?? error;

  return (
    <SafeAreaView style={styles.pantalla}>
      <KeyboardAvoidingView style={styles.pantalla} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
          <Marca grande />
          <Text style={styles.subtitulo}>La pizarra de tu equipo: marcador, estadísticas y entrenamientos en un solo lugar.</Text>

          {modo === "crear" && (
            <>
              <Campo etiqueta="Tu nombre" value={nombre} onChangeText={setNombre} placeholder="Nombre del entrenador" />
              <Campo etiqueta="Nombre del equipo" value={nombreEquipo} onChangeText={setNombreEquipo} placeholder="Ej. Halcones FIME" />
            </>
          )}
          <Campo
            etiqueta="Correo"
            value={correo}
            onChangeText={setCorreo}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="correo@ejemplo.com"
          />
          <Campo etiqueta="Contraseña" value={contrasena} onChangeText={setContrasena} secureTextEntry placeholder="Mínimo 6 caracteres" />

          {mensaje && <Text style={styles.error}>{mensaje}</Text>}

          <Boton titulo={modo === "entrar" ? "Iniciar sesión" : "Crear cuenta"} onPress={enviar} cargando={enviando} />

          <Pressable onPress={() => setModo(modo === "entrar" ? "crear" : "entrar")} style={styles.cambiar}>
            <Text style={styles.cambiarTexto}>
              {modo === "entrar" ? "¿No tienes cuenta? Crea una" : "¿Ya tienes cuenta? Inicia sesión"}
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  contenido: { padding: 24, gap: 16, flexGrow: 1, justifyContent: "center" },
  subtitulo: { fontSize: 15, color: colores.textoSuave, marginBottom: 8 },
  error: { color: colores.peligro, fontSize: 14 },
  cambiar: { alignItems: "center", justifyContent: "center", minHeight: 44 },
  cambiarTexto: { color: colores.acento, fontWeight: "600" },
});
