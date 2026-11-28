# Líbero

App móvil (Android e iOS) para entrenadores de voleibol de sala (6 contra 6). Reúne en un solo lugar el **marcador** del partido, las **estadísticas** de quién anota y cómo, y la **planeación de entrenamientos** con su historial.

Proyecto académico de Ingeniería en Tecnologías de Software (FIME, UANL).

## Funciones

| Sección | Qué hace |
|---|---|
| **Inicio** | Partido en curso, próximo entrenamiento, últimos 5 partidos, roster y nombre del equipo editable |
| **Marcador** | Partido nuevo con presets de reglas (Oficial FIVB, FIVB 2026 en prueba, Escolar o personalizado), modos escuela y competencia, alineación por set, captura de cada punto en máximo 3 toques, saque y rotación automáticos, tiempos, sustituciones, líbero y deshacer. También permite capturar un partido ya jugado desde su hoja de anotación (marcador por set) |
| **Estadísticas** | Resumen de la temporada, máximos anotadores, detalle de cada partido (marcador por set, gráfica de ventaja punto a punto, puntos y errores por jugador, puntos del rival), apartado de rivales y gestión de temporadas |
| **Entrenamientos** | Planear sesiones (calentamiento, parte principal y vuelta a la calma) con una biblioteca de 18 ejercicios, duplicarlas y registrar después asistencia, calificación y notas |

**Sin conexión:** el partido en curso se guarda en el teléfono después de cada punto, y el roster, los partidos y los entrenamientos tienen una copia local para usarse en gimnasios sin señal. Los partidos terminados se suben a Firebase cuando vuelve la conexión.

## Tecnología

- Expo SDK 58, React Native 0.88, expo-router y TypeScript
- Firebase Authentication (correo y contraseña) y Cloud Firestore
- AsyncStorage para los datos locales

## Requisitos

- Node.js 22.18 o superior
- Expo Go (SDK 58) en el teléfono, en la misma red Wi-Fi que la computadora
- Un proyecto de Firebase con Authentication (correo y contraseña) y Firestore, con las reglas de `firestore.rules`

## Puesta en marcha (PowerShell)

```powershell
npm install
Copy-Item .env.example .env   # pega aquí los valores de Firebase Console
npx expo start
```

En Expo Go, escanea el código QR o escribe la dirección `exp://<IP de la computadora>:8081`.

> Si alguna vez hay que borrar `node_modules`, usa `npm ci` en lugar de `Remove-Item`: algunas rutas internas pasan de 260 caracteres y `Remove-Item` las deja a medias.

## Verificación

```powershell
npm test                 # pruebas de la lógica (marcador, estadísticas, roster y entrenamientos)
npx tsc --noEmit         # tipos de TypeScript
npx expo lint            # reglas de estilo
npx expo export --platform android --output-dir $env:TEMP\libero-android   # compila el paquete de Android
```

La lógica vive en funciones puras sin React ni Firebase (`src/marcador/`, `src/estadisticas/`, `src/entrenamientos/`, `src/roster/` y `src/datos/`), por eso se prueba con el ejecutor de pruebas de Node sin compilar.

## Generar el APK (EAS Build)

El archivo `.env` no se sube a EAS porque está en `.gitignore`. Antes de la primera compilación hay que registrar las llaves de Firebase en el entorno `preview` de EAS:

```powershell
npm install -g eas-cli
eas login
eas init                 # vincula el proyecto con tu cuenta de Expo
# Una vez por cada variable de .env.example, con su valor de Firebase Console:
eas env:create --environment preview --name EXPO_PUBLIC_FIREBASE_API_KEY --value "<valor>" --visibility plaintext
eas build --platform android --profile preview
```

Al terminar, EAS muestra un enlace y un QR para descargar el APK. El identificador del paquete es `com.diegordz.libero` y no conviene cambiarlo después de la primera compilación.

## Estructura

| Carpeta | Contenido |
|---|---|
| `app/` | Pantallas y navegación (expo-router) |
| `src/marcador/` | Reglas del marcador: eventos, rotación, saque, líbero, sets |
| `src/estadisticas/` | Cálculo de estadísticas de partido, temporada y rivales |
| `src/entrenamientos/` | Biblioteca de ejercicios y lógica de entrenamientos |
| `src/services/` | Lectura y escritura en Firebase |
| `src/hooks/`, `src/context/` | Estado compartido de la app y copia local de los datos |
| `src/components/` | Componentes visuales reutilizables |

## Documentos

- Diseño: `docs/superpowers/specs/2026-10-22-voleibol-app-design.md`
- Plan de Inicio y Marcador: `docs/superpowers/plans/2026-10-22-inicio-y-marcador.md`
- Revisión del avance y plan de entrega: `docs/superpowers/plans/2026-11-04-revision-y-pendientes.md`
