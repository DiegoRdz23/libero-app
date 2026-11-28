# Edición del equipo, captura de hoja y gráfica de ventaja: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Permitir editar el nombre del equipo, borrar jugadores, capturar partidos terminados desde una hoja (marcador por set) y ver una gráfica de ventaja por set en el detalle del partido.

**Architecture:** La lógica nueva vive en funciones puras probadas con `node --test` (`src/marcador/captura.ts`, `src/estadisticas/ventaja.ts`, `src/inicio/logica.ts`). Las pantallas solo llaman a esas funciones y a los servicios de Firebase. Los partidos capturados de hoja se convierten en eventos normales para reutilizar estadísticas, almacenamiento y sincronización.

**Tech Stack:** Expo SDK 58, React Native 0.88, expo-router, TypeScript, Firebase (Auth + Firestore), AsyncStorage, `react-native-svg` (nueva).

**Spec:** `docs/superpowers/specs/2026-11-28-equipo-captura-hoja-grafica-design.md`

## Global Constraints

- Textos visibles en español y en masculino ("jugadores", "Eliminar jugador").
- Identificadores internos sin renombrar (`Jugadora`, colección `jugadoras`, valores de rol).
- Comentarios del código en español; variables y funciones en camelCase; componentes en PascalCase.
- Colores solo desde `src/constants/colores.ts`: Mecánica `colores.azulNuestro`, rival `colores.naranjaRival`.
- En módulos puros, los imports de valores llevan extensión `.ts` (requisito de `node --test`).
- Escrituras a Firestore sin esperar al servidor (`.catch(() => undefined)`), para funcionar sin señal.
- Commits `feat:`/`fix:`/`docs:`/`refactor:` en inglés con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- El repo usa saltos de línea CRLF.

## Review Focus

1. Marcador de set inválido en la captura (25-24, 24-22, empate, 27-23): debe rechazarse con un mensaje que diga qué set está mal. → prueba en Task 3.
2. Partido que no termina o sigue después de decidido (2 sets ganados de 3 y se captura un tercero; solo 1 set): debe rechazarse. → prueba en Task 3.
3. Set decisivo a 15 puntos (15-13 válido en el 3.º set de un partido a 2 sets ganados, inválido en el 1.º). → prueba en Task 3.
4. Partido con eventos ignorados o sustituciones/tiempos intercalados: la gráfica solo cuenta puntos aplicados. → prueba en Task 5.
5. Nombre del equipo vacío o solo espacios: no se guarda. → prueba en Task 1.

---

### Task 1: Editar el nombre del equipo

**Files:**
- Modify: `src/inicio/logica.ts`, `src/inicio/logica.test.ts` (o el archivo de pruebas existente de Inicio)
- Modify: `src/services/auth.ts`, `src/context/SesionContext.tsx`, `app/(tabs)/inicio.tsx`

**Interfaces:**
- Produces: `validarNombreEquipo(nombre: string): string | null` (mensaje de error o `null`); `MAXIMO_NOMBRE_EQUIPO = 40`; servicio `cambiarNombreEquipo(uid: string, nombre: string): void`; acción de contexto `cambiarNombreEquipo(nombre: string): Promise<void>`.

- [ ] **Step 1: Pruebas** `validarNombreEquipo`: `""` y `"   "` → `"Escribe el nombre del equipo."`; 41 caracteres → `"El nombre puede tener máximo 40 caracteres."`; `"Mecánica"` → `null`.
- [ ] **Step 2:** `npm test` falla (función no existe).
- [ ] **Step 3:** Implementar `validarNombreEquipo` (valida sobre `nombre.trim()`).
- [ ] **Step 4:** Servicio con `updateDoc(doc(db, "entrenadores", uid), { nombreEquipo })` sin esperar. Acción en `SesionContext` con el mismo patrón que `cambiarTemporadaActiva` (Firestore, `CLAVE_PERFIL` y estado).
- [ ] **Step 5:** Inicio: ícono `pencil-outline` (con `accessibilityLabel="Editar nombre del equipo"`) junto al nombre; al tocarlo, el nombre se cambia por `Campo` + botones Guardar / Cancelar; muestra el error de validación.
- [ ] **Step 6:** `npm test`, `npx tsc --noEmit`, `npx expo lint` en verde. Commit `feat: allow editing the team name from home`.

### Task 2: Eliminar jugador

**Files:**
- Modify: `src/services/jugadoras.ts`, `app/roster/[id].tsx`

**Interfaces:**
- Produces: `eliminarJugadora(uid: string, id: string): void` (con `deleteDoc`, sin esperar; mismo patrón que `src/services/entrenamientos.ts:42`).

- [ ] **Step 1:** Implementar el servicio.
- [ ] **Step 2:** En el formulario, solo si `inicial` existe: `Boton variante="peligro" titulo="Eliminar jugador" icono="trash-outline"` que abre `Alert.alert("Eliminar jugador", "¿Eliminar a {nombre}? Sus estadísticas en partidos pasados se conservan.", [Cancelar, Eliminar (destructive)])`; al confirmar, elimina y `router.back()`.
- [ ] **Step 3:** `npx tsc --noEmit` y `npx expo lint` en verde. Commit `feat: allow deleting a player from the roster`.

### Task 3: Lógica de captura desde hoja

**Files:**
- Create: `src/marcador/captura.ts`, `src/marcador/captura.test.ts`
- Modify: `src/marcador/tipos.ts` (campo `capturadoDeHoja?: boolean` en `Partido`, comentado)

**Interfaces:**
- Consumes: `esSetDecisivo`, `calcularEstado` de `./logica.ts`; `ReglasPartido`, `Alineacion`, `Evento` de `./tipos.ts`.
- Produces:
  - `type MarcadorSet = { nuestro: number; rival: number }`
  - `validarSets(reglas: ReglasPartido, sets: MarcadorSet[]): string | null`
  - `eventosDesdeMarcador(alineacion: Alineacion, sets: MarcadorSet[]): Evento[]`

Regla de un set `n` (1-based): `objetivo = esSetDecisivo(reglas, n) ? puntosSetDecisivo : puntosPorSet`; `alto = max`, `bajo = min`. Válido si `alto ≥ objetivo` y (`alto === objetivo` y `alto − bajo ≥ diferenciaMinima`, o `alto > objetivo` y `alto − bajo === diferenciaMinima`). Además, nadie llega a `setsParaGanar` antes del último set y el ganador del último set llega exactamente a `setsParaGanar`.

Generación de un set: `inicioSet` (saque alternado: nuestro en sets impares, rival en pares); luego puntos intercalados (`nuestro` → `sinAsignar`, `rival` → `meritoRival`) mientras ambos tengan puntos pendientes, empezando por el perdedor; después los restantes del ganador. Así el último punto siempre es del ganador y el set no se cierra antes.

- [ ] **Step 1: Pruebas** con `PRESETS.oficial.reglas` y `PRESETS.escolar.reglas`:
  - `[{25,23},{17,25},{15,13}]`… con oficial (a 3 sets) → mensaje de partido incompleto; con escolar (a 2, decisivo a 15) `[{23,25},{25,17},{15,13}]` → `null`.
  - `{25,24}` → `"El set 1 no es válido (25-24): se gana con 2 puntos de diferencia."`; `{24,22}` → mensaje de set 1 no válido; `{27,23}` → no válido; `{20,20}` → no válido.
  - `{15,13}` como set 1 en escolar → no válido.
  - Escolar `[{25,20},{25,18},{25,10}]` → `"El partido ya estaba decidido en el set 2."`; `[{25,20}]` → `"Faltan sets: nadie llegó a 2 sets ganados."`.
  - Lista vacía → `"Agrega al menos un set."`.
  - Ida y vuelta: `calcularEstado(escolar, eventosDesdeMarcador(A, sets))` con los sets de FARQ da `terminado === true`, `marcadoresSets` igual a los sets y `ganador === "nuestro"`; lo mismo con `[{26,24},{25,27},{16,14}]`.
- [ ] **Step 2:** `npm test` falla.
- [ ] **Step 3:** Implementar ambas funciones y el campo en `tipos.ts`.
- [ ] **Step 4:** `npm test` en verde. Commit `feat: add score-sheet capture logic`.

### Task 4: Pantalla para capturar un partido ya jugado

**Files:**
- Create: `app/partidos/capturar.tsx`
- Modify: `app/partidos/_layout.tsx` (título "Capturar partido"), `app/(tabs)/marcador.tsx` (botón)

**Interfaces:**
- Consumes: `validarSets`, `eventosDesdeMarcador`, `MarcadorSet` (Task 3); `crearPlantilla` de `@/marcador/plantilla`; `almacenDe(uid).agregarPendiente`; `sincronizarPendientes`; `sugerirRivales`, `resumirRivales`; `PRESETS`; `DateTimePicker`.

- [ ] **Step 1:** En Marcador (solo cuando no hay partido en curso), debajo de "Empezar partido": `Boton variante="secundario" icono="document-text-outline" titulo="Capturar partido ya jugado"` → `router.push("/partidos/capturar")`.
- [ ] **Step 2:** Pantalla con tarjetas: Fecha (DateTimePicker modo fecha, como en `app/entrenamiento/[id].tsx`; no permite fechas futuras), Rival (Campo + sugerencias), Reglas (Chips con los 3 presets, sin personalizado), Jugadores (lista de activos con casillas, todos marcados al inicio; contador "N elegidos (mínimo 6)"), Sets (filas "Set n" con dos campos numéricos Mecánica / Rival; botones "Agregar set" y quitar el último).
- [ ] **Step 3:** Guardar: valida rival no vacío, al menos 6 jugadores y `validarSets`; arma el `Partido` (id local de Firestore como en `PartidoContext.iniciar`, `fecha` a las 12:00 del día elegido, `temporadaId` activa, `modo: "escuela"`, `numerosRival: []`, alineación = 6 primeros elegidos por número, `plantilla = crearPlantilla(elegidos)`, `capturadoDeHoja: true`); `agregarPendiente`, `sincronizarPendientes` y `router.replace({ pathname: "/partidos/[id]", params: { id } })`.
- [ ] **Step 4:** Regenerar rutas tipadas si `tsc` marca la ruta nueva (`$env:CI=1; npx expo start --offline` y detenerlo). `npx tsc --noEmit` y `npx expo lint` en verde. Commit `feat: capture finished matches from a score sheet`.

### Task 5: Lógica de la ventaja por set

**Files:**
- Create: `src/estadisticas/ventaja.ts`, `src/estadisticas/ventaja.test.ts`

**Interfaces:**
- Consumes: `eventosAplicados` de `../marcador/logica.ts`.
- Produces: `ventajaPorSet(partido: Partido): number[][]`; cada arreglo empieza en `0` y agrega `+1`/`−1` acumulado por punto nuestro/rival; regresa `[]` si `partido.capturadoDeHoja`.

- [ ] **Step 1: Pruebas:** set con `N,R,R,N,N` → `[0,1,0,-1,0,1]`; dos sets producen dos arreglos y el segundo reinicia en 0; tiempos y sustituciones no agregan valores; un punto después de cerrar el set (ignorado por `eventosAplicados`) no aparece; el partido FARQ reconstruido del set 2 termina en `+8` y su longitud es 43; `capturadoDeHoja: true` → `[]`.
- [ ] **Step 2:** `npm test` falla.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** `npm test` en verde. Commit `feat: compute per-set lead progression`.

### Task 6: Gráfica de ventaja en el detalle del partido

**Files:**
- Create: `src/components/GraficaVentaja.tsx`
- Modify: `package.json` (con `npx expo install react-native-svg`), `app/partidos/[id].tsx`, `README.md`

**Interfaces:**
- Consumes: `ventajaPorSet` (Task 5).
- Produces: `<GraficaVentaja numeroSet={number} ventaja={number[]} marcador={{ nuestro: number; rival: number }} nombreEquipo={string} rival={string} />`.

- [ ] **Step 1:** `npx expo install react-native-svg`.
- [ ] **Step 2:** Componente: ancho del contenedor (`onLayout`), alto 96; escala vertical simétrica con `max(|mín|, |máx|, 3)`; línea de empate punteada en `colores.borde`; trazo con segmentos sobre cero en `azulNuestro` y bajo cero en `naranjaRival` (dividir el trazo en el cruce con cero, o recortar con dos `ClipPath`); encabezado "Set n · 23–25"; leyenda "▲ {nombreEquipo}" / "▼ {rival}" con texto; `accessibilityLabel` del tipo "Set 1: máxima ventaja de Mecánica 3, máxima de FARQ 5, final 23 a 25".
- [ ] **Step 3:** En el detalle, una `Tarjeta etiqueta="Ventaja por set"` debajo de "Marcador por set", solo si `ventajaPorSet(partido).length > 0`, con una gráfica por set.
- [ ] **Step 4:** README: mencionar en Estadísticas la gráfica de ventaja y la captura de partidos desde hoja; en Inicio/Roster, editar nombre y eliminar jugadores.
- [ ] **Step 5:** `npm test`, `npx tsc --noEmit`, `npx expo lint`, `npx expo export --platform android --output-dir $env:TEMP\libero-android` en verde. Commit `feat: show per-set lead chart on match detail`.
