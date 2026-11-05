# Revisión del avance y plan hacia la entrega del 10 de noviembre

| Campo | Valor |
|---|---|
| Fecha de la revisión | 4 de noviembre de 2026 |
| Rama revisada | `feat/inicio-marcador` (commit `4c8a01c`) |
| Días para la entrega | 6 (5 al 10 de noviembre) |
| Spec de referencia | `docs/superpowers/specs/2026-10-22-voleibol-app-design.md` |

---

## 1. Estado actual

### 1.1 Incidencias del entorno (bloquean todo lo demás)

| # | Incidencia | Evidencia | Impacto |
|---|---|---|---|
| E1 | La carpeta `src/` completa está borrada del disco, sin commitear | `git status`: 27 archivos ` D` (componentes, contextos, lógica, servicios y pruebas) | La app no compila. **Se recupera íntegra** con `git restore src`, porque todo está en el commit `4c8a01c` |
| E2 | `node_modules` quedó a medias | Solo quedan 7 carpetas (`@babel` a `@expo`), modificadas hoy a las 10:53 PM; faltan `typescript`, `expo`, `react-native`, etc. | No corren `tsc`, `expo lint` ni `expo start`. Se arregla con `npm install` |
| E3 | El repositorio no tiene remoto | `git remote -v` no regresa nada | Todo el trabajo existe solo en esta computadora. E1 y E2 muestran que ese riesgo es real |
| E4 | La rama de trabajo no está integrada | `main` solo tiene el commit de documentación (`278aa45`) | La entrega debe salir de `main` o de una rama acordada |

### 1.2 Lo que ya funciona (según el código del commit `4c8a01c`)

| Módulo del spec | Estado | Notas |
|---|---|---|
| Inicio de sesión y perfil del equipo | Completo | Registro con temporada inicial, perfil en caché para abrir sin internet |
| 5.1 Inicio | Parcial | Partido en curso, últimos 5 partidos y roster. Falta "Próximo entrenamiento" y abrir el detalle de un partido |
| 5.1 Roster | Completo | Alta, edición y baja lógica (activa/inactiva), validación de número repetido |
| 5.2 Marcador | Completo | Presets, modos escuela y competencia, alineación, captura en ≤ 3 toques, tiempos, sustituciones, líbero, deshacer, resumen, guardado local y subida diferida |
| 5.3 Estadísticas | **No iniciado** | Pantalla "Próximamente" |
| 5.4 Rivales | **No iniciado** | — |
| 5.5 Entrenamientos | **No iniciado** | Pantalla "Próximamente" |
| Pruebas | 19 de 19 en PASS | `npm test` sobre `src/marcador/` (lógica y almacén) |
| `tsc` y lint | Sin verificar | No se pueden correr hasta resolver E2 |
| APK (EAS Build) | No iniciado | No existe `eas.json` |

---

## 2. Hallazgos de la revisión de código

Ordenados por severidad. "Demo" indica si puede fallar durante la presentación.

| # | Severidad | Hallazgo | Archivo | Demo | Propuesta |
|---|---|---|---|---|---|
| H1 | Alta | **Sin internet, el roster sale vacío al abrir la app.** El SDK web de Firestore en React Native solo guarda caché en memoria; tras reiniciar la app sin señal, `escucharJugadoras` regresa una lista vacía y la alineación pide "al menos 6 jugadoras". Esto contradice el anti-objetivo 3.3 y la restricción de conectividad | `src/hooks/useJugadoras.ts`, `src/services/jugadoras.ts` | Sí | Guardar el roster en AsyncStorage (como ya se hace con el perfil) y usarlo mientras llega Firestore |
| H2 | Alta | **El partido guarda solo los ids de las jugadoras.** Si después se cambia el nombre o el número de una jugadora, las estadísticas de partidos viejos muestran los datos nuevos; sin roster cargado, se ven como "Jugadora" | `src/marcador/tipos.ts` (`Partido`) | Sí | Al iniciar el partido, guardar en él una copia `{ id, nombre, numero, rol }` de las jugadoras activas. Las estadísticas leen de esa copia |
| H3 | Media | **La pantalla se apaga durante el partido** si el anotador tarda en capturar | `app/partido/en-juego.tsx` | Sí | `npx expo install expo-keep-awake` y `useKeepAwake()` en la pantalla del partido |
| H4 | Media | **Carrera al quitar pendientes.** `sincronizarPendientes` sube todos en paralelo y cada `quitarPendiente` lee y reescribe la lista; si dos terminan juntos, uno puede quedar como pendiente y subirse otra vez. Además se dispara en cada visita a Inicio, aunque haya una sincronización en curso | `src/services/partidos.ts` | No | Recorrer los pendientes en secuencia y usar una bandera para no correr dos sincronizaciones a la vez. No se pierden datos (la escritura es idempotente), pero es un caso que un profesor puede señalar |
| H5 | Media | **"Deshacer" no confirma qué se deshizo.** Un toque accidental borra un punto sin aviso | `app/partido/en-juego.tsx` | Sí | Mostrar un aviso breve: "Se deshizo: punto de #7 Ana". Ya existe `mostrarAviso` |
| H6 | Baja | Los partidos pendientes (sin subir) no aparecen en "Últimos 5 partidos" hasta que hay señal | `app/(tabs)/inicio.tsx` | Posible | Mezclar la lista de Firestore con `listarPendientes()` |
| H7 | Baja | Cerrar sesión no pide confirmación (el ícono está junto al nombre del equipo) | `app/(tabs)/inicio.tsx` | No | `Alert` de confirmación |
| H8 | Baja | Si falla la escritura del perfil al crear la cuenta, el usuario queda creado en Auth sin perfil y ya no puede registrarse con ese correo | `src/services/auth.ts` | No | Documentarlo como limitación o permitir crear el perfil al iniciar sesión |
| H9 | Baja | `validarJugadora` y `leerNumerosRival` son funciones puras pero viven junto a código de Firebase o de pantalla, así que no tienen pruebas | `src/services/jugadoras.ts`, `app/(tabs)/marcador.tsx` | No | Moverlas a un módulo sin dependencias y probarlas |

**Lo que está bien hecho y conviene conservar:** la lógica del marcador como funciones puras sobre una lista de eventos (sección 6.2 del spec), las pruebas que cubren los 5 puntos de "Review Focus" del plan anterior, el respaldo del partido en curso después de cada evento, las claves de almacenamiento por entrenador y los comentarios en español.

---

## 3. Lo que falta del spec

### 3.1 Necesario para la demo de la sección 2 del spec

| # | Pendiente | Sección del spec |
|---|---|---|
| P1 | Estadísticas: lista de partidos de la temporada activa (fecha, rival, resultado) | 5.3 |
| P2 | Detalle del partido: marcador por set, puntos por jugadora, puntos por error del rival, errores propios por jugadora y desglose por tipo en modo competencia | 5.3 |
| P3 | Tocar un partido en Inicio abre su detalle | 5.1 |
| P4 | Entrenamientos, pestaña Planear: fecha, hora, objetivo, tres bloques con ejercicios y minutos, duración total | 5.5 |
| P5 | Biblioteca precargada con los 16 ejercicios del documento base (8.3); Claude redacta objetivo, descripción y material, y Diego los revisa | 5.5 |
| P6 | Entrenamientos, pestaña Historial: asistencia por jugadora, calificación 1–5 y nota | 5.5 |
| P7 | Tarjeta "Próximo entrenamiento" en Inicio ("Hoy", "Mañana" o fecha) | 5.1 |
| P8 | APK con EAS Build (`eas.json`, perfil `preview`) | 4, 6.1 |

### 3.2 Comprometido en el spec, pero recortable si falta tiempo

| # | Pendiente | Sección | Si se recorta |
|---|---|---|---|
| R1 | Resumen de temporada: ganados/perdidos y máximas anotadoras | 5.3 | Se muestra solo la lista de partidos |
| R2 | Apartado de Rivales con partidos y números que más anotan | 5.4 | Se documenta como trabajo futuro |
| R3 | Crear temporadas y cambiar la activa | 5.3 | Se usa la temporada creada con la cuenta |
| R4 | Sugerir rivales anteriores al crear un partido | 5.4 | Se escribe el nombre a mano |
| R5 | Duplicar un entrenamiento y crear ejercicios propios | 5.5 | Solo biblioteca precargada |

### 3.3 Entregables no técnicos

- Capturas de pantalla de los flujos (el spec las acepta como "diseño").
- Actualizar el `README.md` con las secciones nuevas y cómo instalar el APK.
- Integrar la rama a `main`.

---

## 4. Plan por día

Cada bloque termina con `npm test`, `npx tsc --noEmit`, `npx expo lint` y un commit.

| Día | Trabajo | Resultado verificable |
|---|---|---|
| **Hoy, 4 nov** | **Paso 0:** detener el servidor de Expo, `git restore src`, `npm install`, verificar `npm test`, `tsc` y lint. Crear el repositorio en GitHub (privado) y subir `main` y la rama | La app vuelve a abrir en Expo Go; el código está respaldado fuera de la computadora |
| **5 nov** | Robustez del marcador: H1 (roster en caché), H2 (copia de jugadoras en el partido), H3 (pantalla encendida), H4 (sincronización en secuencia), H5 (aviso al deshacer). Escribir `src/estadisticas/calculos.ts` (funciones puras: puntos por jugadora, errores, desglose por tipo, resumen de temporada) con sus pruebas | Prueba en modo avión: abrir la app, armar alineación y jugar un set. Nuevas pruebas en PASS |
| **6 nov** | Estadísticas: P1, P2 y P3. Si sobra tiempo, R1 | Flujo 3 de la sección 2 del spec funcionando |
| **7 nov** | Entrenamientos: modelo en Firestore (`entrenadores/{uid}/entrenamientos`), biblioteca de 16 ejercicios (P5), pantalla Planear (P4) y tarjeta de Inicio (P7) | Dar de alta un entrenamiento y verlo como "Próximo" en Inicio |
| **8 nov** | Historial de entrenamientos (P6). Si sobra tiempo: R2, H6 y H7 | Flujo 4 de la sección 2 del spec funcionando |
| **9 nov** | APK con EAS (P8), ensayo completo de la demo con un solo teléfono y en modo avión, capturas, `README.md`, integrar a `main` | APK instalado; los 4 flujos de la sección 2 corren sin errores |
| **10 nov** | Entrega | — |

**Margen:** el plan no deja días libres. Si algo se atrasa, el orden de recorte es R4 → R5 → R3 → R2 → R1. P1 a P8 y H1 a H3 no se recortan, porque sin ellos falla la demo.

---

## 5. Decisiones que necesita tomar Diego

1. **Remoto de GitHub:** ¿repositorio privado o público, y con qué nombre?
2. **Biblioteca de ejercicios (P5):** el spec pide que Diego revise los textos de los 16 ejercicios antes de la entrega. Conviene reservar 30 minutos el 7 u 8 de noviembre.
3. **Alcance de Rivales (R2):** confirmar si se puede dejar como trabajo futuro.

---

## 6. Avance registrado

### 5 de noviembre de 2026 (rama `feat/offline-y-estadisticas`)

| Elemento | Estado | Commit |
|---|---|---|
| E1–E4 (entorno, remoto, rama) | Resuelto | — |
| Nombre de la app: Líbero (`com.diegordz.libero`) | Hecho | `5a1c788` |
| Expo SDK 58 / React Native 0.88 | Hecho | `1b6c0e9` |
| H1 Roster sin conexión (copia local genérica `useColeccionLocal`) | Hecho | `63bc69f`, `2c8e5d9` |
| H2 Plantilla de jugadoras en cada partido | Hecho | `e95c38c` |
| H3 Pantalla encendida · H5 Aviso al deshacer | Hecho | `91efe35` |
| H4 Sincronización en secuencia | Hecho | `0aba7f8` |
| H6 Partidos pendientes visibles · H7 Confirmar cierre de sesión | Hecho | `2c8e5d9` |
| H8 Recuperar cuenta sin perfil | Hecho | `de2130d` |
| H9 Lógica pura del formulario con pruebas | Hecho | `de2130d` |
| P1–P3 Estadísticas: temporada, detalle de partido, acceso desde Inicio | Hecho | `2c8e5d9` |
| R1 Resumen de temporada · R2 Rivales | Hecho | `2c8e5d9` |
| R4 Sugerir rivales anteriores | Hecho | `de2130d` |
| P4–P7 Entrenamientos: Planear, biblioteca (16 + 2), Historial, tarjeta de Inicio | Hecho | `53ed766` |
| R5 Duplicar entrenamiento | Hecho (sin ejercicios propios) | `53ed766` |
| R3 Crear temporadas y cambiar la activa | Hecho | `632b1af` |
| P8 APK con EAS Build | `eas.json` y pasos en el README listos; falta compilar con la cuenta de Expo de Diego | — |
| Revisión de los textos de la biblioteca por Diego | Pendiente | — |
| Prueba en teléfono de todos los flujos | Pendiente (Diego) | — |
