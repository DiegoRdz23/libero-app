# App de voleibol "3 en 1": documento de diseño

| Campo | Valor |
|---|---|
| Fecha | 22 de octubre de 2026 |
| Responsable | Diego |
| Estado | Borrador para aprobación |
| Fecha de entrega | **10 de noviembre de 2026** |
| Documento de referencia | `C:\Users\Diego\Downloads\voleibol-base-proyecto.md` (investigación de reglas, estadísticas y entrenamiento; en adelante, "documento base") |

Convención de este documento: las decisiones marcadas **[Diego]** las tomó Diego en la conversación de diseño. Las marcadas **[Claude]** son decisiones de diseño tomadas por Claude que Diego puede corregir al revisar el documento.

---

## 1. Propósito

Es una app móvil (Android e iOS) para el **entrenador de un equipo de voleibol de sala** (6 contra 6). Reúne en un solo lugar tres herramientas que hoy están separadas, en inglés o son caras: el **marcador** del partido, las **estadísticas** de quién anota y cómo, y la **planeación de entrenamientos** con su historial.

La app debe servir a dos tipos de usuario **[Diego]**:

- **Escuelas:** entrenadores que quieren llevar el marcador y saber quién anotó, sin complicarse.
- **Equipos de competencia:** entrenadores que además quieren saber de qué tipo fue cada punto (ataque, saque directo o bloqueo) y cuáles fueron los errores propios.

Es un proyecto académico. El 10 de noviembre de 2026 se entregan **tres cosas** **[Diego]**: un prototipo funcional, el diseño y la documentación.

## 2. Qué significa que salga bien

En la presentación del 10 de noviembre, Diego, con un solo teléfono, puede:

1. Abrir la app y ver en **Inicio** el próximo entrenamiento, los últimos 5 partidos y el roster.
2. Crear un **partido nuevo** contra un rival, capturar puntos de ambos equipos indicando quién anotó o quién se equivocó, y ver que la app lleva sola el saque, la rotación, el cambio de set y el ganador.
3. Entrar a **Estadísticas**, abrir ese partido y ver el marcador de cada set y quién anotó.
4. Dar de alta un **entrenamiento**, registrar después cómo le fue al equipo y verlo en el historial.

## 3. Objetivos, no objetivos y anti-objetivos

### 3.1 Objetivos (entran en la entrega)

- Las cuatro secciones descritas en la sección 5, funcionando con datos reales en Firebase.
- Marcador que aplica correctamente las reglas configuradas: puntos por set, diferencia de 2, set decisivo, sets para ganar, saque y rotación.
- Dos modos de captura: **escuela** y **competencia** (sección 5.2.4).
- Estadísticas del equipo propio y, en un apartado separado, del rival.
- Entrenamientos: alta de sesiones e historial.

### 3.2 No objetivos (se quedan fuera de esta entrega)

- Voleibol de playa.
- Calificar **cada toque** con la escala de 6 símbolos de DataVolley (documento base, 9.3). Se puede agregar después: el modelo de eventos (sección 6.2) lo permite.
- Varios teléfonos capturando el mismo partido. **[Diego]** Un solo dispositivo lleva marcador y estadísticas.
- Cuentas para jugadoras. **[Claude]** Solo el entrenador inicia sesión.
- Varios equipos por entrenador. **[Claude]** En esta entrega, un entrenador tiene un equipo.
- Sanciones y tarjetas, video challenge, compartir el marcador en vivo, exportación a CSV o Excel, y sugerencias automáticas de ejercicios según las estadísticas.

### 3.3 Anti-objetivos (fallaría aunque "funcione")

- **Capturar un punto toma demasiado tiempo** y el anotador se pierde la siguiente jugada. Ningún punto debe requerir más de **3 toques después del botón azul o rojo**, es decir, 4 en total **[Claude]**.
- **Se pierde un partido a la mitad** porque se cerró la app, se apagó el teléfono o no había señal.
- El marcador declara mal al ganador de un set o del partido.
- La app aparece en inglés o con terminología de voleibol mal usada.

## 4. Restricciones

| Restricción | Detalle |
|---|---|
| Fecha | 10 de noviembre de 2026; a partir del 22 de octubre quedan 19 días |
| Plataforma | Android e iOS. Se presenta en Expo Go o en un APK |
| Conectividad | En los gimnasios suele haber mala señal; el marcador debe funcionar **sin internet** |
| Idioma | Interfaz en español |
| Entorno de desarrollo | Windows 11 y PowerShell |
| Convenciones de código | `camelCase` para variables y funciones, `PascalCase` para componentes y comentarios en español. Commits con prefijo `feat:`, `fix:`, `docs:` o `refactor:` y descripción en inglés |

## 5. Funcionalidad

La navegación es una **barra inferior con cuatro pestañas**: Inicio, Marcador, Estadísticas y Entrenamientos **[Diego]**.

### 5.1 Inicio (dashboard)

**[Diego]**

- **Próximo entrenamiento:** el entrenamiento más cercano a partir de ahora, con la etiqueta "Hoy", "Mañana" o la fecha, su hora, su objetivo y su duración. Si no hay ninguno programado, se muestra un acceso para crear uno.
- **Últimos 5 partidos:** rival, resultado en sets y si fue ganado o perdido. Al tocar uno se abre su detalle en Estadísticas.
- **Roster:** número de cada jugadora. Al tocarlo se abre la gestión del roster.

**Roster [Claude]:** cada jugadora tiene nombre, número de camiseta (1–99), rol (colocadora, opuesta, central, receptora-atacante o líbero) y un indicador de si está activa. Se pueden agregar, editar y dar de baja jugadoras.

### 5.2 Marcador

#### 5.2.1 Nuevo partido

- El nombre del equipo propio se toma del perfil del entrenador; no se vuelve a escribir **[Diego]**.
- El entrenador escribe el nombre del rival **[Diego]** y, si quiere, los números de sus jugadoras **[Claude]**.
- Se elige el **modo de captura**: escuela o competencia **[Claude]** (sección 5.2.4).
- Se eligen las reglas con un preset que se puede ajustar (documento base, sección 2, recuadro "Para la app") **[Claude]**:

| Preset | Sets para ganar | Puntos por set | Set decisivo | Sustituciones por set | Tiempos por set |
|---|---|---|---|---|---|
| Oficial FIVB | 3 (mejor de 5) | 25 | 15 | 6 | 2 |
| FIVB 2026 en prueba | 3 | 25 | 15 | 8 | 2 |
| Escolar | 2 (mejor de 3) | 25 | 15 | 6 | 2 |
| Personalizado | editable | editable | editable | editable | editable |

  En todos los presets la diferencia mínima es de 2 puntos y no hay tope de puntos.

- Se registra quién saca primero, porque es el resultado del sorteo.
- **Alineación inicial [Claude]:** antes de cada set se eligen las 6 jugadoras en cancha y su posición (1 a 6). Desde el segundo set se propone la alineación del set anterior para editarla. Sin alineación no se pueden llevar la rotación ni el saque. La líbero **no** puede ir en la alineación inicial (ver 5.2.6).

#### 5.2.2 Pantalla del partido

**[Diego]**

- **Arriba a la izquierda**, el equipo propio con sus puntos y, debajo, el **botón azul** "Punto nuestro".
- **Abajo a la derecha**, el rival con sus puntos y, debajo, el **botón rojo** "Punto rival".
- En la parte superior, el número de set y el marcador de sets.

Además **[Claude]**:

- Un indicador de qué equipo tiene el saque y, en el equipo propio, quién saca.
- Un botón **Deshacer** que elimina el último evento. Se puede deshacer varias veces.
- Botones para **tiempo** y **sustitución**, con contador frente al límite de las reglas. Una sustitución cambia a una jugadora en la alineación, en la misma posición.
- Avisos de "Cambio de lado" (en el set decisivo, cuando un equipo llega a 8 puntos) y de fin de set y de partido.

#### 5.2.3 Flujo para capturar un punto

**[Diego]**, con los detalles del modo competencia **[Claude]**:

**Punto nuestro (botón azul):**

1. Aparecen las jugadoras en cancha más dos opciones: **"Error del rival"** **[Claude]** y "Sin asignar".
2. Se toca quién hizo el punto, o "Error del rival" si el punto vino de una falla del rival. "Error del rival" termina el flujo aquí: no se pide número ni tipo, para que la captura sea rápida **[Claude]**.
3. Solo en modo competencia, y si se eligió a una jugadora: se toca el tipo de punto (**ataque**, **saque directo** o **bloqueo**).

**Punto rival (botón rojo):**

1. Se elige cómo fue: **Error nuestro** o **Mérito del rival**.
2. Si fue error nuestro: se toca quién se equivocó (o "Sin asignar"). En modo competencia, también el tipo de error (**saque**, **recepción**, **ataque** u **otra falta**, como red o invasión) **[Claude]**.
3. Si fue mérito del rival: si se capturaron sus números, se toca cuál anotó; si no, el punto solo se suma. En modo competencia, también el tipo de punto (ataque, saque directo o bloqueo) **[Claude]**.

Cada flujo termina en un máximo de 3 toques después del botón de color. El punto se suma al marcador en cuanto se completa el flujo.

#### 5.2.4 Modos de captura

| | Escuela | Competencia |
|---|---|---|
| Quién anotó | Sí | Sí |
| Quién se equivocó | Sí | Sí |
| Tipo de punto o de error | No | Sí |

El modo se elige al crear el partido y no cambia durante el partido **[Claude]**.

#### 5.2.5 Reglas que la app aplica sola

Vienen del documento base, secciones 2 y 5:

- **Rally point:** cada jugada da un punto. Si anota el equipo que recibía, ese equipo gana el saque y **rota** en sentido horario: la jugadora de la posición 2 pasa a la 1 y saca.
- **Fin de set:** al llegar a los puntos del set (o a los del set decisivo) con al menos 2 de ventaja.
- **Fin de partido:** al ganar los sets necesarios.
- **Saque al inicio de cada set:** lo tiene el equipo que **no** sacó primero en el set anterior. En el set decisivo se pregunta de nuevo quién saca, porque hay un nuevo sorteo.
- Límite de tiempos y de sustituciones por set.

#### 5.2.6 Líbero

**[Claude]** Es una versión simplificada de la regla 19 (documento base, 2.10):

- Un botón **"Entra líbero"** reemplaza a una jugadora de la fila de atrás (posiciones 5 o 6, o la 1 si el equipo propio está recibiendo). **No cuenta como sustitución.**
- Antes de que la líbero tenga que **sacar** (llegar a la posición 1 con el saque propio) o pasar a la **fila de adelante** (posición 4), la app regresa automáticamente a la jugadora que reemplazó y lo avisa.
- También se puede sacar a la líbero a mano con **"Sale líbero"**.
- Mientras está en cancha, la líbero aparece en las listas para elegir quién anotó o quién se equivocó.
- En esta entrega solo se maneja una líbero en cancha a la vez y no se valida la regla de "una jugada completa entre reemplazos".

### 5.3 Estadísticas

**[Diego]**

- **Temporadas:** se elige una temporada y se ven sus partidos con fecha, rival y resultado.
- **Detalle del partido:** el marcador de cada set y **quién anotó**, con el total de puntos por jugadora, los puntos por error del rival y, en modo competencia, el desglose por tipo.

Además **[Claude]**:

- En el detalle del partido, los **errores propios por jugadora**.
- **Resumen de la temporada:** partidos ganados y perdidos, y las jugadoras que más anotan, con el desglose por tipo cuando haya datos del modo competencia.
- **Temporadas:** el entrenador las crea (por ejemplo, "Temporada 2026") y marca una como activa; los partidos nuevos se guardan en la temporada activa. Al crear la cuenta se genera una temporada con el año en curso.

### 5.4 Rivales (apartado separado)

**[Diego]** Las estadísticas del rival van en un apartado aparte. Su ubicación es **[Claude]**: es una sección dentro de Estadísticas que lista los equipos rivales. En cada rival se ven:

- Los partidos jugados contra él y sus resultados.
- Qué números del rival anotaron más y de qué tipo (cuando hay datos).

Un rival se identifica por su nombre. Al crear un partido se sugieren los rivales anteriores para no escribirlos dos veces **[Claude]**.

### 5.5 Entrenamientos

Tiene dos pestañas **[Diego]**:

**Planear (alta de entrenamientos) [Claude]:**

- Un entrenamiento tiene fecha, hora, objetivo y tres bloques: **calentamiento**, **parte principal** y **vuelta a la calma** (documento base, 8.2).
- Cada bloque contiene ejercicios con sus minutos. La app muestra la duración total.
- Los ejercicios se eligen de una **biblioteca precargada** con los 16 ejercicios del documento base (8.3), o el entrenador crea los suyos. Una ficha de ejercicio tiene nombre, fundamento, nivel, objetivo, descripción y material.
- **Contenido de la biblioteca [Claude]:** el documento base solo da el nombre, el nivel y la idea central de cada ejercicio. Claude redacta el objetivo, la descripción y el material de los 16, con terminología en español de México, y Diego los revisa antes de la entrega.
- Se puede **duplicar** un entrenamiento anterior.

**Historial (cómo le fue al equipo) [Claude]:**

- Después de un entrenamiento se registran la **asistencia** por jugadora, una **calificación general** del 1 al 5 y una **nota** libre.
- El historial lista los entrenamientos pasados con fecha, objetivo, asistencia (por ejemplo, 11/12) y calificación.

## 6. Decisiones técnicas

### 6.1 Herramientas

| Elemento | Decisión |
|---|---|
| Framework | **Expo + expo-router + TypeScript**, con las mismas versiones que el proyecto CamaFlow (Expo 57, React Native 0.86) **[Claude]**. Diego ya domina esa configuración |
| Backend | **Firebase**: Authentication con correo y contraseña, y Firestore **[Diego]** |
| Distribución | Expo Go para el desarrollo y APK con EAS Build para la entrega |

### 6.2 El partido como lista de eventos

**[Claude]**, según el documento base, 5.3.

- Un partido se guarda como una **lista ordenada de eventos**: inicio de set (con alineación y saque), punto (con equipo, jugadora, tipo y si fue error), tiempo, sustitución y fin de partido.
- El marcador, la rotación, el saque y las estadísticas **se calculan** a partir de los eventos. "Deshacer" consiste en quitar el último evento.
- Esa lógica vive en funciones puras de TypeScript, sin dependencias de React ni de Firebase, para poder probarla aparte.

### 6.3 Funcionamiento sin conexión

- **El partido en curso se guarda en el teléfono** después de cada evento (por ejemplo, con AsyncStorage). Si la app se cierra, al abrirla de nuevo se ofrece continuar el partido.
- Al terminar el partido, o cuando vuelva la conexión, el partido se sube a Firestore.
- **No basta con la caché de Firestore**: en React Native el SDK web de Firebase guarda en memoria las escrituras pendientes, así que se pierden si la app se cierra sin conexión.

### 6.4 Diseño visual

**[Diego]** Fondos y tipografía de la paleta "Gris piedra", con los botones azul y rojo de la paleta "Carbón y crema":

| Token | Color | Uso |
|---|---|---|
| `fondo` | `#e9e8e5` | Fondo de pantallas |
| `tarjeta` | `#f7f6f3` | Tarjetas y barra de pestañas |
| `texto` | `#2a2a2a` | Texto principal |
| `textoSuave` | `#7c7b77` | Etiquetas y texto secundario |
| `borde` | `#d9d7d2` | Bordes y separadores |
| `acento` | `#3f4a55` | Tarjeta destacada y pestaña activa |
| `azulNuestro` | `#4e729a` | Botón y puntos del equipo propio (originalmente `#6d8fb5`; ver nota) |
| `rojoRival` | `#b25238` | Botón y puntos del rival (originalmente `#c8694f`; ver nota) |
| `gana` / `pierde` | `#557a55` / `#a64b3c` | Resultados G/P |

**[Claude]** Si el texto blanco sobre `azulNuestro` o `rojoRival` no alcanza un contraste legible (4.5:1 para texto normal), se oscurece el tono sin cambiar el color.

**Aplicado el 5 de noviembre de 2026 [Diego]:** los tonos originales daban 3.36:1 (azul) y 3.76:1 (rojo) con texto blanco. Se oscurecieron sin cambiar el matiz a `#4e729a` y `#b25238`, que dan 5.0:1 con texto blanco y 4.6:1 como texto sobre las tarjetas.

Los bocetos aprobados están en [`bocetos/pantallas-v1.html`](bocetos/pantallas-v1.html) (acomodo de las cuatro pantallas) y [`bocetos/colores-v1.html`](bocetos/colores-v1.html) (paletas; la elegida es la combinación descrita arriba). Sirven como referencia de acomodo, no de detalle visual. Hay dos cambios que no aparecen en los bocetos: la opción "Error del rival" del botón azul (5.2.3) y la paleta final de esta sección.

## 7. Entregables del 10 de noviembre

| Entregable | Contenido |
|---|---|
| Prototipo funcional | La app corriendo con los flujos de la sección 2 |
| Diseño | **[Diego]** Basta con la app funcionando y sus capturas; no se piden pantallas en Figma ni en otra herramienta |
| Documentación | **[Diego]** El profesor no fijó formato y por ahora no la pide; el esfuerzo se concentra en el desarrollo |

**Entrega parcial del 22 de octubre de 2026 [Diego]:** los módulos de **Inicio** (sección 5.1, incluido el roster) y **Marcador** (sección 5.2), con el inicio de sesión y el perfil del equipo que necesitan. Estadísticas y Entrenamientos se construyen después. Mientras no exista el módulo de Entrenamientos, la tarjeta de "Próximo entrenamiento" muestra su estado vacío.

## 8. Lo que queda a criterio de quien construya

- La estructura de carpetas, la librería de componentes y el manejo de estado.
- El esquema exacto de colecciones y documentos de Firestore y sus reglas de seguridad, siempre que cada entrenador solo vea sus propios datos.
- La forma de los eventos y de los cálculos de la sección 6.2.
- Las pruebas: como mínimo, pruebas automáticas de la lógica del marcador (fin de set, set decisivo, rotación, saque y deshacer).
- El orden de construcción, siempre que el marcador y su lógica queden listos primero, porque son el centro de la demo.
