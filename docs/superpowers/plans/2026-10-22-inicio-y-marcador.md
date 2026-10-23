# Inicio y Marcador: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Entregar hoy (22 de octubre de 2026) la app con inicio de sesión, la pestaña de Inicio con su roster y el Marcador completo, guardando en Firebase.

**Architecture:** La app es Expo + expo-router con 4 pestañas. Un partido es una lista de eventos y todo su estado (puntos, sets, saque, rotación y líbero) se calcula con funciones puras en `src/marcador/`, probadas con `node --test`. El partido en curso se guarda en AsyncStorage tras cada evento y al terminar se sube a Firestore en `entrenadores/{uid}/partidos`.

**Tech Stack:** Expo 57, expo-router 57, React Native 0.86.3, React 19.2.3, TypeScript 6, Firebase JS SDK 12 (Auth + Firestore), AsyncStorage 2.2.0, `@expo/vector-icons`. Las mismas versiones de `C:\Users\Diego\camaflow\package.json`.

**Spec:** `docs/superpowers/specs/2026-10-22-voleibol-app-design.md` (secciones 5.1, 5.2 y 6). Los bocetos están en `docs/superpowers/specs/bocetos/`.

## Global Constraints

- Ruta del proyecto: `C:\Users\Diego\voleibol`. Diego trabaja en Windows y PowerShell, así que los comandos del plan son de PowerShell.
- Interfaz 100 % en español. La terminología del voleibol sigue el documento base: saque, recepción, ataque, bloqueo, líbero, set y rotación.
- Nombres: `camelCase` para variables y funciones, `PascalCase` para componentes. Los identificadores de dominio van en español (`calcularEstado`, `jugadoraId`).
- Comentarios en español, claros y suficientes para que un profesor siga el código. Cada archivo de `src/marcador/` lleva un comentario inicial que explica su responsabilidad.
- Commits con prefijo `feat:`, `fix:`, `docs:` o `refactor:` y descripción en inglés. **Sin trailer `Co-Authored-By`.**
- `src/marcador/` no importa nada de React, React Native, Expo ni Firebase. Solo usa `import type` entre sus archivos, para que `node --test` lo corra sin compilar. No usa `enum` ni `namespace`, porque el *type stripping* de Node no los soporta.
- Colores, exactamente como en la sección 6.4 del spec: `fondo #e9e8e5`, `tarjeta #f7f6f3`, `texto #2a2a2a`, `textoSuave #7c7b77`, `borde #d9d7d2`, `acento #3f4a55`, `azulNuestro #6d8fb5`, `rojoRival #c8694f`, `gana #557a55`, `pierde #a64b3c`.
- Captura de un punto: como máximo 3 toques después del botón azul o rojo.
- La configuración de Firebase sale de variables `EXPO_PUBLIC_FIREBASE_*` en `.env`, que no se sube a git; `.env.example` sí se sube.

## Review Focus

1. **La app se cierra a la mitad del partido:** al abrirla de nuevo, el marcador, el set, el saque y la rotación son los mismos. Prueba: `almacen.test.ts`, "recupera el partido guardado tal cual" (Task 3).
2. **Empate en 24-24:** el set no termina en 25-24 y sí en 26-24; en el set decisivo, lo mismo en 14-14 y 16-14. Prueba: `logica.test.ts`, "no cierra el set sin 2 de ventaja" (Task 2).
3. **Deshacer el punto que cerró un set o el partido:** el set se reabre con el marcador anterior y se vuelven a aceptar puntos. Prueba: `logica.test.ts`, "deshacer el punto ganador reabre el set" (Task 2).
4. **Toques después de terminar el set o el partido:** un punto mientras se espera alineación, o con el partido terminado, no cambia nada. Prueba: `logica.test.ts`, "ignora puntos fuera de un set en curso" (Task 2).
5. **No hay internet al terminar el partido:** el partido no se pierde; queda pendiente y se reintenta al volver a Inicio. Prueba: `almacen.test.ts`, "conserva los partidos pendientes hasta confirmarlos" (Task 3).

---

### Task 1: Proyecto base, Firebase y navegación

**Files:**
- Create: `package.json`, `app.json`, `tsconfig.json`, `metro.config.js`, `eslint.config.js`, `.gitignore`, `.env.example`, `README.md`
- Create: `src/config/firebase.ts`, `src/types/firebase-auth.d.ts`, `src/constants/colores.ts`
- Create: `app/_layout.tsx`, `app/index.tsx`, `app/(tabs)/_layout.tsx`, `app/(tabs)/inicio.tsx`, `app/(tabs)/marcador.tsx`, `app/(tabs)/estadisticas.tsx`, `app/(tabs)/entrenamientos.tsx`

**Interfaces:**
- Produces: `auth`, `db` (desde `@/config/firebase`); `colores` (objeto con los 10 tokens de Global Constraints, desde `@/constants/colores`); el alias `@/*` → `./src/*`.

- [ ] **Step 1: Crear el proyecto replicando CamaFlow.** `package.json` lleva las dependencias de CamaFlow, salvo `expo-notifications`, `expo-glass-effect`, `expo-symbols` y `@expo/ui`. Agrega el script `"test": "node --test src/**/*.test.ts"`. Copia `tsconfig.json` (añade `"allowImportingTsExtensions": true`), `metro.config.js`, `eslint.config.js`, `.gitignore`, `.env.example` y los dos archivos de `src/config/firebase.ts` y `src/types/firebase-auth.d.ts`. En el `console.warn` cambia `[CamaFlow]` por `[Voleibol]`. En `app.json` pon `name: "Voleibol"`, `slug: "voleibol"`, `scheme: "voleibol"` y `backgroundColor: "#e9e8e5"` en el splash y en el ícono adaptativo; los íconos son los de la plantilla de Expo.
- [ ] **Step 2: Instalar dependencias.** Corre `npm install` en `C:\Users\Diego\voleibol`. Resultado esperado: termina sin errores `ERESOLVE`.
- [ ] **Step 3: Crear la navegación.** `app/(tabs)/_layout.tsx` define 4 pestañas en este orden, con su título e ícono de Ionicons: Inicio (`home-outline`), Marcador (`stopwatch-outline`), Estadísticas (`stats-chart-outline`) y Entrenamientos (`barbell-outline`). Tienen `tabBarActiveTintColor: colores.acento` y el fondo de la barra en `colores.tarjeta`. Estadísticas y Entrenamientos muestran por ahora un estado vacío con el texto "Próximamente". `app/index.tsx` redirige a `/(tabs)/inicio`. `app/_layout.tsx` es un `Stack` con `contentStyle: { backgroundColor: colores.fondo }`; la sesión se agrega en el Task 4.
- [ ] **Step 4: Verificar que compila.** Corre `npx tsc --noEmit` y luego `npx expo export --platform web --output-dir $env:TEMP\voleibol-web`. Resultado esperado: ninguno de los dos marca errores.
- [ ] **Step 5: Commit.** Corre `git init`, `git add .` y `git commit -m "feat: scaffold expo app with tabs and firebase config"`. El spec, el plan y los bocetos que ya existen en `docs/` entran en este commit.

### Task 2: Lógica del marcador

**Files:**
- Create: `src/marcador/tipos.ts`, `src/marcador/presets.ts`, `src/marcador/logica.ts`
- Test: `src/marcador/logica.test.ts`

**Interfaces:**
- Produces, en `tipos.ts`:

```ts
export type Lado = 'nuestro' | 'rival';
export type ModoCaptura = 'escuela' | 'competencia';
export type TipoPunto = 'ataque' | 'saque' | 'bloqueo';
export type TipoError = 'saque' | 'recepcion' | 'ataque' | 'otra';
export type OrigenPunto = 'jugadora' | 'errorRival' | 'sinAsignar' | 'errorNuestro' | 'meritoRival';
// Ids de jugadoras; el índice 0 es la posición 1 y el 5 la posición 6
export type Alineacion = [string, string, string, string, string, string];
export interface ReglasPartido {
  setsParaGanar: number; puntosPorSet: number; puntosSetDecisivo: number;
  diferenciaMinima: number; cambioLadoDecisivo: number;
  tiemposPorSet: number; sustitucionesPorSet: number;
}
export type Evento =
  | { tipo: 'inicioSet'; alineacion: Alineacion; saque: Lado }
  | { tipo: 'punto'; lado: Lado; origen: OrigenPunto; jugadoraId?: string;
      numeroRival?: number; tipoPunto?: TipoPunto; tipoError?: TipoError }
  | { tipo: 'tiempo'; lado: Lado }
  | { tipo: 'sustitucion'; saleId: string; entraId: string }
  | { tipo: 'entraLibero'; liberoId: string; reemplazaId: string }
  | { tipo: 'saleLibero' };
export type Aviso = 'cambioLado' | 'finSet' | 'finPartido' | 'liberoSaleAutomatico';
export interface EstadoPartido {
  numeroSet: number;                       // 0 antes del primer inicioSet
  puntos: Record<Lado, number>;            // del set actual
  setsGanados: Record<Lado, number>;
  marcadoresSets: Record<Lado, number>[];  // sets ya terminados, en orden
  saque: Lado | null;
  saqueInicialSet: Lado | null;            // quién sacó primero en el set actual
  rotacion: Alineacion | null;             // equipo propio; incluye a la líbero si está en cancha
  libero: { liberoId: string; reemplazaId: string } | null;
  tiemposUsados: Record<Lado, number>;
  sustitucionesUsadas: number;
  esperandoAlineacion: boolean;            // true antes de cada set
  terminado: boolean;
  ganador: Lado | null;
  avisos: Aviso[];                         // solo los que produjo el último evento
}
export interface Partido {
  id: string; rival: string; numerosRival: number[]; modo: ModoCaptura;
  reglas: ReglasPartido; fecha: string /* ISO 8601 */; temporadaId: string; eventos: Evento[];
}
```

- Produces, en `presets.ts`: `PRESETS: Record<'oficial' | 'prueba2026' | 'escolar', { nombre: string; reglas: ReglasPartido }>` con los valores de la tabla 5.2.1 del spec. Los nombres son "Oficial FIVB", "FIVB 2026 en prueba" y "Escolar". En los tres, `diferenciaMinima: 2` y `cambioLadoDecisivo: 8`.
- Produces, en `logica.ts`:
  - `rotar(rotacion: Alineacion): Alineacion`
  - `esSetDecisivo(reglas: ReglasPartido, numeroSet: number): boolean`. Es decisivo cuando `numeroSet === setsParaGanar * 2 - 1`.
  - `calcularEstado(reglas: ReglasPartido, eventos: Evento[]): EstadoPartido`
  - `puedeAgregar(reglas: ReglasPartido, eventos: Evento[], evento: Evento): { ok: true } | { ok: false; motivo: string }`
  - `saqueInicialSugerido(reglas: ReglasPartido, estado: EstadoPartido): Lado | null`
  - `jugadoraAlSaque(estado: EstadoPartido): string | null`. Es `rotacion[0]` si el saque es `nuestro`; si no, `null`.

- [ ] **Step 1: Escribir las pruebas que fallan** en `logica.test.ts` (`node:test` y `node:assert/strict`; importa de `./logica.ts` y `./presets.ts`). Usa la alineación `A = ['a','b','c','d','e','f']`, las reglas `PRESETS.oficial.reglas` salvo que se indique otra cosa, y un helper que agregue N puntos de un lado.
  - "rota en sentido horario": `rotar(A)` da `['b','c','d','e','f','a']`.
  - "cierra el set a 25 con 2 de ventaja": tras `inicioSet` y 25-23, `marcadoresSets[0]` es `{nuestro:25, rival:23}`, `setsGanados.nuestro === 1`, `esperandoAlineacion === true` y `avisos` incluye `'finSet'`.
  - "no cierra el set sin 2 de ventaja": en 24-24 más un punto nuestro (25-24) el set sigue abierto; con otro punto nuestro (26-24) se cierra.
  - "el set decisivo es a 15": con `PRESETS.escolar.reglas` y 1-1 en sets, el set 3 se cierra en 15-13 y no en 15-14.
  - "termina el partido": con `oficial` y 3 sets ganados por `nuestro`, `terminado === true`, `ganador === 'nuestro'` y `avisos` incluye `'finPartido'`.
  - "el receptor que anota gana el saque y rota": con `saque:'rival'`, un punto nuestro deja `saque === 'nuestro'` y `rotacion` igual a `['b','c','d','e','f','a']`. Con `saque:'nuestro'`, un punto nuestro no cambia `rotacion`.
  - "un punto rival con saque nuestro solo cambia el saque": `saque === 'rival'` y `rotacion` igual a `A`.
  - "avisa cambio de lado una vez en el decisivo": en el set 5 de `oficial`, el punto que lleva a un equipo a 8 trae `'cambioLado'` en `avisos`, y el siguiente punto ya no.
  - "deshacer el punto ganador reabre el set": calcular con los eventos menos el último del 25-23 da `puntos {nuestro:24, rival:23}`, `esperandoAlineacion === false` y `setsGanados.nuestro === 0`.
  - "ignora puntos fuera de un set en curso": un `punto` antes de cualquier `inicioSet`, después de cerrar un set o con el partido terminado no cambia `puntos` ni `setsGanados`; y `puedeAgregar` regresa `ok: false`.
  - "sugiere el saque inicial": si en el set 1 sacó `nuestro`, para el set 2 sugiere `'rival'`; para el set decisivo regresa `null`.
  - "limita tiempos y sustituciones": el 3.er `tiempo` de un lado en el mismo set da `ok: false`. La 7.ª `sustitucion` del set da `ok: false`. También da `ok: false` una sustitución cuyo `entraId` ya está en cancha o cuyo `saleId` no está.
  - "la líbero entra solo atrás y no cuenta como sustitución": `entraLibero` reemplazando a `'e'` (índice 4) da `ok: true`, pone `'L'` en `rotacion[4]` y deja `sustitucionesUsadas === 0`. Reemplazar a `'c'` (índice 2) da `ok: false`.
  - "la líbero sale sola antes de pasar adelante": con `'L'` en el índice 4 y saque rival, un punto nuestro rota; `rotacion[3]` vuelve a ser `'e'`, `libero === null` y `avisos` incluye `'liberoSaleAutomatico'`. Al deshacer ese punto, `'L'` está otra vez en el índice 4.
- [ ] **Step 2: Correr las pruebas para ver que fallan.** Comando: `npm test`. Resultado esperado: FAIL porque no se encuentra el módulo `./logica.ts`.
- [ ] **Step 3: Implementar `tipos.ts`, `presets.ts` y `logica.ts`.** `calcularEstado` recorre los eventos en orden y descarta los que `puedeAgregar` rechazaría en ese punto. `rotar` hace `nueva[i] = vieja[(i + 1) % 6]`. Cuando el equipo propio rota o gana el saque, si la líbero queda en el índice 3, o en el índice 0 con saque propio, se cambia por `reemplazaId` y se emite `'liberoSaleAutomatico'`. En cada `inicioSet` se reinician `tiemposUsados`, `sustitucionesUsadas` y `libero`. `entraLibero` es válido si no hay líbero en cancha, `liberoId` no está en la rotación y `reemplazaId` está en el índice 4 o 5, o en el 0 con saque rival.
- [ ] **Step 4: Correr las pruebas para ver que pasan.** Comando: `npm test`. Resultado esperado: todas en PASS.
- [ ] **Step 5: Commit.** Mensaje: `git commit -m "feat: add pure scoreboard logic with rotation and libero rules"`.

### Task 3: Partido en curso guardado en el teléfono

**Files:**
- Create: `src/marcador/almacen.ts`
- Test: `src/marcador/almacen.test.ts`

**Interfaces:**
- Consumes: `Partido` (Task 2).
- Produces: `interface AlmacenClaveValor { getItem(k: string): Promise<string | null>; setItem(k: string, v: string): Promise<void>; removeItem(k: string): Promise<void> }` y `crearAlmacenPartido(almacen: AlmacenClaveValor)`. Esta función regresa `{ guardarEnCurso(p: Partido): Promise<void>; cargarEnCurso(): Promise<Partido | null>; borrarEnCurso(): Promise<void>; agregarPendiente(p: Partido): Promise<void>; listarPendientes(): Promise<Partido[]>; quitarPendiente(id: string): Promise<void> }`. Las claves son `voleibol:partidoEnCurso` y `voleibol:partidosPendientes`.

- [ ] **Step 1: Escribir las pruebas que fallan** con un almacén falso en memoria (un `Map`).
  - "recupera el partido guardado tal cual": `cargarEnCurso()` después de `guardarEnCurso(p)` es `deepEqual` a `p`, con 30 eventos incluidos. Después de `borrarEnCurso()` regresa `null`.
  - "regresa null si lo guardado está dañado": con `'{no es json'` en la clave, `cargarEnCurso()` regresa `null` y no lanza error.
  - "conserva los partidos pendientes hasta confirmarlos": después de `agregarPendiente(p1)` y `agregarPendiente(p2)`, `listarPendientes()` tiene 2 partidos. Al repetir `agregarPendiente(p1)` no se duplica. Después de `quitarPendiente(p1.id)` queda solo `p2`.
- [ ] **Step 2: Correr las pruebas.** Comando: `npm test`. Resultado esperado: FAIL en `almacen.test.ts`.
- [ ] **Step 3: Implementar `almacen.ts`.** Guarda en JSON y atrapa los errores de `JSON.parse`.
- [ ] **Step 4: Correr las pruebas.** Comando: `npm test`. Resultado esperado: todas en PASS.
- [ ] **Step 5: Commit.** Mensaje: `git commit -m "feat: persist in-progress and pending matches locally"`.

### Task 4: Sesión y perfil del equipo

**Files:**
- Create: `src/types/entrenador.ts`, `src/services/auth.ts`, `src/context/SesionContext.tsx`, `app/login.tsx`, `firestore.rules`
- Modify: `app/_layout.tsx`

**Interfaces:**
- Produces: `interface Entrenador { uid: string; nombre: string; correo: string; nombreEquipo: string; temporadaActivaId: string }`. También `useSesion(): { entrenador: Entrenador | null; cargando: boolean; error: string | null; iniciarSesion(correo: string, contrasena: string): Promise<boolean>; crearCuenta(datos: { nombre: string; nombreEquipo: string; correo: string; contrasena: string }): Promise<boolean>; cerrarSesion(): Promise<void> }` y `SesionProvider`.
- Firestore: `entrenadores/{uid}` guarda `{ nombre, correo, nombreEquipo, temporadaActivaId, creadoEn }`; `entrenadores/{uid}/temporadas/{id}` guarda `{ nombre, creadaEn }`.

- [ ] **Step 1: Implementar `services/auth.ts`.** `crearCuenta` crea el usuario con `createUserWithEmailAndPassword` y escribe en un `writeBatch` el perfil y la temporada `"Temporada <año actual>"`. `temporadaActivaId` apunta a esa temporada. Incluye `mensajeErrorAuth(err)`, que traduce al español los códigos `auth/invalid-credential`, `auth/email-already-in-use`, `auth/weak-password`, `auth/invalid-email` y `auth/network-request-failed`, y regresa un mensaje genérico para cualquier otro.
- [ ] **Step 2: Implementar `SesionContext.tsx`**, con el mismo patrón que `C:\Users\Diego\camaflow\src\context\AuthContext.tsx`: `onAuthStateChanged` y luego la carga del perfil. Si no hay perfil, se cierra la sesión y se muestra un error.
- [ ] **Step 3: Implementar `app/login.tsx` y proteger las rutas.** La pantalla tiene dos modos, "Iniciar sesión" y "Crear cuenta". El segundo pide nombre del entrenador, nombre del equipo, correo y contraseña, con un mínimo de 6 caracteres. `app/_layout.tsx` envuelve todo en `SesionProvider` y usa `Stack.Protected`: `(tabs)`, `roster` y `partido` requieren sesión; `login`, no tenerla.
- [ ] **Step 4: Escribir `firestore.rules`.** `match /entrenadores/{uid}/{document=**} { allow read, write: if request.auth != null && request.auth.uid == uid; }`. Todo lo demás se niega.
- [ ] **Step 5: Verificar.** Corre `npx tsc --noEmit` y `npx expo lint` sin errores. Con el `.env` de Diego, en Expo Go: crear una cuenta lleva a Inicio; en Firebase Console aparecen `entrenadores/{uid}` y su temporada; al cerrar y abrir la app, la sesión sigue activa.
- [ ] **Step 6: Commit.** Mensaje: `git commit -m "feat: add coach sign-up, sign-in and team profile"`.

### Task 5: Roster

**Files:**
- Create: `src/types/jugadora.ts`, `src/services/jugadoras.ts`, `app/roster/_layout.tsx`, `app/roster/index.tsx`, `app/roster/[id].tsx`

**Interfaces:**
- Produces: `type Rol = 'colocadora' | 'opuesta' | 'central' | 'receptora' | 'libero'`, `interface Jugadora { id: string; nombre: string; numero: number; rol: Rol; activa: boolean }` y `ETIQUETAS_ROL: Record<Rol, string>`, con los textos "Colocadora", "Opuesta", "Central", "Receptora-atacante" y "Líbero". También `escucharJugadoras(uid: string, alCambiar: (j: Jugadora[]) => void): () => void` (ordena por `numero`), `guardarJugadora(uid: string, j: Omit<Jugadora, 'id'>, id?: string): Promise<string>` y `validarJugadora(j: Omit<Jugadora, 'id'>, otras: Jugadora[], id?: string): string | null`.
- Firestore: `entrenadores/{uid}/jugadoras/{id}`.

- [ ] **Step 1: Implementar `jugadoras.ts`.** `validarJugadora` regresa estos mensajes: "Escribe el nombre" si el nombre está vacío; "El número debe ir del 1 al 99" si no es entero en ese rango; "Ya hay una jugadora activa con el número N" si se repite entre las activas, sin contar la que se está editando.
- [ ] **Step 2: Implementar las pantallas.** `roster/index.tsx` muestra la lista con número, nombre, rol y si está activa, más un botón "Agregar jugadora". `roster/[id].tsx` es el formulario; `id === 'nueva'` significa alta. Tiene un selector de rol y un interruptor "Activa"; muestra el error de `validarJugadora` junto al botón Guardar.
- [ ] **Step 3: Verificar.** Corre `npx tsc --noEmit` sin errores. En Expo Go: dar de alta 8 jugadoras, entre ellas una líbero, editar una y desactivarla. Un número repetido muestra el mensaje de error.
- [ ] **Step 4: Commit.** Mensaje: `git commit -m "feat: add roster management"`.

### Task 6: Partidos en Firestore y pantalla de Inicio

**Files:**
- Create: `src/services/partidos.ts`, `src/components/TarjetaPartido.tsx`
- Modify: `app/(tabs)/inicio.tsx`

**Interfaces:**
- Consumes: `Partido` y `calcularEstado` (Task 2), `crearAlmacenPartido` (Task 3), `useSesion` (Task 4) y `escucharJugadoras` (Task 5).
- Produces: `interface ResumenPartido { setsNuestro: number; setsRival: number; marcadores: { nuestro: number; rival: number }[]; ganado: boolean }`, que se agrega a `src/marcador/tipos.ts`. Funciones: `resumirPartido(p: Partido): ResumenPartido`, que va en `src/marcador/logica.ts` con su prueba "resume sets y marcadores" en `logica.test.ts`; `subirPartido(uid: string, p: Partido): Promise<void>`, que escribe `{ ...p, resumen, guardadoEn: serverTimestamp() }` en `entrenadores/{uid}/partidos/{p.id}`; `escucharUltimosPartidos(uid: string, limite: number, alCambiar: (ps: (Partido & { resumen: ResumenPartido })[]) => void): () => void`, ordenada por `fecha` descendente; y `sincronizarPendientes(uid: string): Promise<void>`, que sube cada pendiente y lo quita solo si `subirPartido` se resolvió.

- [ ] **Step 1: Agregar la prueba "resume sets y marcadores" y `resumirPartido`.** Un partido 3-1 con marcadores 25-20, 22-25, 25-18 y 25-23 da `setsNuestro 3`, `setsRival 1`, los 4 marcadores en orden y `ganado: true`. Corre `npm test`: debe fallar antes de implementar y pasar después.
- [ ] **Step 2: Implementar `partidos.ts`.**
- [ ] **Step 3: Implementar la pantalla de Inicio** según el boceto `pantallas-v1.html`:
  - El encabezado muestra `entrenador.nombreEquipo`.
  - Si `cargarEnCurso()` regresa un partido, aparece una tarjeta destacada "Partido en curso vs {rival} · Continuar" que abre `/partido/en-juego`.
  - La tarjeta "Próximo entrenamiento" muestra por ahora el estado vacío "Sin entrenamientos programados".
  - La tarjeta "Últimos 5 partidos" usa `TarjetaPartido`: rival, "G 3-1" en `colores.gana` o "P 1-3" en `colores.pierde`, y la fecha corta. Sin partidos, dice "Aún no hay partidos. Crea uno en Marcador".
  - La tarjeta "Roster (N)" muestra círculos con el número de cada jugadora activa (la líbero con fondo distinto) y abre `/roster`.
  - Al enfocar la pantalla (`useFocusEffect`) se corre `sincronizarPendientes`.
- [ ] **Step 4: Verificar.** Corre `npm test`, `npx tsc --noEmit` y `npx expo lint`, sin errores. En Expo Go, Inicio muestra el nombre del equipo, el roster del Task 5 y los estados vacíos.
- [ ] **Step 5: Commit.** Mensaje: `git commit -m "feat: add home dashboard with recent matches and roster"`.

### Task 7: Marcador (nuevo partido, alineación, captura y cierre)

**Files:**
- Create: `src/context/PartidoContext.tsx`, `src/components/HojaCaptura.tsx`, `src/components/SelectorAlineacion.tsx`, `app/partido/_layout.tsx`, `app/partido/alineacion.tsx`, `app/partido/en-juego.tsx`, `app/partido/resumen.tsx`
- Modify: `app/(tabs)/marcador.tsx`, `app/_layout.tsx` (agregar `PartidoProvider` dentro de `SesionProvider`)

**Interfaces:**
- Consumes: todo lo de los Tasks 2 a 6.
- Produces: `usePartido(): { partido: Partido | null; estado: EstadoPartido | null; cargando: boolean; iniciar(datos: Omit<Partido, 'id' | 'fecha' | 'temporadaId' | 'eventos'>): Promise<void>; agregar(evento: Evento): Promise<{ ok: true } | { ok: false; motivo: string }>; deshacer(): Promise<void>; guardarYTerminar(): Promise<void>; descartar(): Promise<void> }`. `agregar` y `deshacer` llaman a `guardarEnCurso` después de cada cambio. `guardarYTerminar` agrega el partido a pendientes, borra el partido en curso y llama a `sincronizarPendientes` sin esperar a que termine.

- [ ] **Step 1: Implementar `PartidoContext.tsx`.** Al montarse carga `cargarEnCurso()`. El `id` se genera con `doc(collection(db, 'entrenadores', uid, 'partidos')).id`, que funciona sin conexión. `fecha` es `new Date().toISOString()`.
- [ ] **Step 2: Implementar la pestaña Marcador (`marcador.tsx`).** Si hay un partido en curso, muestra "Continuar partido vs {rival}". Si no, muestra el formulario "Nuevo partido":
  - Nombre del equipo propio, solo lectura.
  - Rival, obligatorio.
  - "Números del rival (opcional)", como texto separado por comas: se aceptan enteros del 1 al 99, sin repetir.
  - Modo, con las opciones Escuela y Competencia.
  - Preset (Oficial FIVB, FIVB 2026 en prueba, Escolar o Personalizado). En Personalizado los 7 campos de `ReglasPartido` se pueden editar.
  - "¿Quién saca primero?", con las opciones Nosotros y Rival.
  - El botón "Empezar" llama a `iniciar` y abre `/partido/alineacion`.
- [ ] **Step 3: Implementar la alineación.** `SelectorAlineacion` dibuja la cancha con 4-3-2 arriba (red) y 5-6-1 abajo, como en el documento base 2.4. Cada posición se toca para elegir a una jugadora activa que no sea líbero ni esté ya colocada. El botón "Iniciar set N" se activa con las 6 posiciones llenas y agrega `inicioSet`. El saque se propone con `saqueInicialSugerido`; si regresa `null` (set 1 o set decisivo), se pregunta "¿Quién saca?". Desde el set 2, la alineación arranca con la `rotacion` del set anterior sin la líbero.
- [ ] **Step 4: Implementar la pantalla del partido (`en-juego.tsx`)** según el boceto:
  - Arriba, "Set N · Sets X – Y".
  - El equipo propio arriba a la izquierda, con puntos en `colores.azulNuestro` y el botón "+ Punto nuestro". El rival abajo a la derecha, con puntos en `colores.rojoRival` y el botón "+ Punto rival".
  - Un indicador de saque, con "Saca #N Nombre" cuando saca el equipo propio.
  - Un botón "Deshacer".
  - Una fila de acciones: "Tiempo nuestro (u/2)", "Tiempo rival (u/2)", "Sustitución (u/6)" y "Entra líbero" o "Sale líbero". Los límites salen de `reglas`; si `agregar` regresa `ok: false`, se muestra el motivo en un `Alert`.
  - "Sustitución" pide primero quién sale (de la rotación) y luego quién entra (activas fuera de cancha que no sean líbero).
  - Si `estado.avisos` trae `cambioLado` o `liberoSaleAutomatico`, se muestra un aviso que no bloquea la pantalla.
  - Con `finSet`, la app navega a `/partido/alineacion` para el siguiente set; con `finPartido`, a `/partido/resumen`.
- [ ] **Step 5: Implementar `HojaCaptura.tsx`**, un `Modal` que sube desde abajo, con los flujos exactos de la sección 5.2.3 del spec:
  - **Azul:** se elige entre las jugadoras en cancha (`estado.rotacion`), "Error del rival" o "Sin asignar". En modo competencia, si se eligió a una jugadora, se pide además el tipo: Ataque, Saque directo o Bloqueo.
  - **Rojo:** se elige "Error nuestro" o "Mérito del rival". Con "Error nuestro", se elige entre las jugadoras en cancha o "Sin asignar" y, en modo competencia, el tipo de error: Saque, Recepción, Ataque u Otra falta. Con "Mérito del rival", se eligen los `numerosRival` o "Sin número" (si no hay números capturados, se omite este paso) y, en modo competencia, el tipo.
  - Cada flujo termina en `agregar({ tipo: 'punto', ... })` y cierra la hoja. Un botón "Cancelar" cierra sin registrar.
- [ ] **Step 6: Implementar el resumen (`resumen.tsx`).** Muestra el ganador, los sets y los marcadores de cada set, con el botón "Guardar partido" (`guardarYTerminar` y vuelta a Inicio). "Deshacer último punto" regresa a `en-juego`. Desde `en-juego`, un menú "Terminar sin guardar" pide confirmación y llama a `descartar`.
- [ ] **Step 7: Verificar.** Corre `npm test`, `npx tsc --noEmit`, `npx expo lint` y `npx expo export --platform web --output-dir $env:TEMP\voleibol-web`, todo sin errores. En Expo Go, con el preset Escolar:
  1. Jugar un set hasta 25-23: aparece la alineación del set 2 con el saque sugerido.
  2. Cerrar la app a mitad del set 2 y abrirla: Inicio muestra "Partido en curso" y el marcador es el mismo.
  3. Terminar el partido 2-0 y guardarlo: aparece en "Últimos 5 partidos" y en Firestore.
  4. Con el modo avión activado, guardar otro partido; al quitar el modo avión y volver a Inicio, se sube.
- [ ] **Step 8: Commit.** Mensaje: `git commit -m "feat: add live scoreboard with point capture, lineup and match summary"`.
