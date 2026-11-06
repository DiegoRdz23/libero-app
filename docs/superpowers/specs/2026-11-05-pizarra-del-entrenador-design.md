# Líbero — Dirección visual «Pizarra del entrenador»

**Fecha:** 5 de noviembre de 2026  
**Producto:** Líbero, aplicación móvil para entrenadores de voleibol  
**Stack existente:** Expo SDK 58, React Native 0.88, TypeScript, Expo Router, Firebase y AsyncStorage  
**Tipo de documento:** especificación de diseño para implementación  
**Estado:** propuesta aprobada para prototipo de interfaz

## 1. Intención

Líbero debe sentirse como la pizarra de trabajo de un entrenador: clara, organizada y útil durante toda la semana, no solamente durante un partido.

La dirección visual debe transmitir:

- control sobre el equipo;
- lectura rápida de la información;
- continuidad entre partidos, roster y entrenamientos;
- confianza cuando no hay conexión;
- una personalidad deportiva sobria, sin parecer una aplicación infantil ni un panel empresarial genérico.

La pantalla de Inicio será el centro de la experiencia. Debe responder rápidamente tres preguntas:

1. ¿Qué tiene mi equipo hoy?
2. ¿Cuál es la acción más importante que puedo realizar ahora?
3. ¿Qué ocurrió recientemente?

## 2. Objetivos

### 2.1 Objetivos incluidos

- Rediseñar visualmente Inicio con jerarquía clara.
- Aplicar la identidad «Pizarra del entrenador» a los componentes compartidos.
- Mantener accesibles las acciones de crear partido, continuar partido, planear entrenamiento y consultar resultados.
- Hacer visibles los estados offline, pendiente de sincronización y datos vacíos.
- Mejorar la percepción de producto terminado sin cambiar los contratos de datos ni la lógica del dominio.
- Mantener el funcionamiento en teléfonos pequeños y con texto del sistema aumentado.

### 2.2 Fuera de alcance

- No cambiar Firebase, Firestore, autenticación ni reglas de seguridad.
- No cambiar el modelo de datos de partidos, jugadoras, temporadas o entrenamientos.
- No reescribir la lógica del marcador.
- No agregar una librería de componentes sin autorización explícita.
- No agregar navegación nueva.
- No trabajar en `main`.
- No reemplazar la persistencia offline existente.

### 2.3 Antiobjetivos

La implementación falla si:

- convierte todas las pantallas en tarjetas idénticas;
- usa color como única forma de comunicar ganado/perdido, seleccionado/no seleccionado u online/offline;
- agrega decoración de voleibol que no ayude a leer o actuar;
- hace más lento el registro de puntos;
- rompe el flujo actual en modo avión;
- depende de un tamaño de pantalla específico.

## 3. Dirección visual

### 3.1 Personalidad

La referencia es una pizarra táctica moderna, no una textura literal de gis. La app debe usar estructura, líneas, bloques de agenda y pequeños indicadores de estado para comunicar organización.

La interfaz debe sentirse calmada en Inicio y más intensa en Marcador. El marcador puede conservar el contraste azul/rojo necesario para separar equipos, pero debe usar la misma base de superficies, tipografía y espaciado.

### 3.2 Paleta propuesta

Los valores deben centralizarse en `src/constants/colores.ts`. No escribir hexadecimales nuevos directamente en las pantallas.

| Token | Valor | Uso |
|---|---|---|
| `fondo` | `#F3F0E8` | Fondo general de las pantallas de gestión |
| `tarjeta` | `#FFFDF7` | Superficies principales |
| `texto` | `#202725` | Texto principal |
| `textoSuave` | `#697772` | Texto secundario y metadatos |
| `borde` | `#DED8C9` | Divisores y contornos suaves |
| `acento` | `#203B3A` | Acción principal, navegación y encabezados fuertes |
| `verdeEquipo` | `#6E9F87` | Estado positivo, entrenamiento y roster |
| `naranjaRival` | `#B95E3E` | Rival, pérdidas y acciones de alerta |
| `amarillo` | `#C9933D` | Pendiente, atención o sincronización en espera |
| `exito` | `#4F8061` | Ganado y confirmado |
| `peligro` | `#A64E42` | Error o acción destructiva |

Reglas:

- El texto principal siempre debe conservar contraste suficiente.
- `verdeEquipo`, `naranjaRival` y `amarillo` nunca deben ser el único indicador del estado.
- Los estados deben combinar color, texto e icono o forma.
- No usar degradados como decoración general.

### 3.3 Tipografía

No agregar una dependencia de fuentes solamente para completar este rediseño. Usar la familia del sistema disponible en React Native, con una jerarquía intencional:

| Nivel | Tamaño orientativo | Peso | Uso |
|---|---:|---:|---|
| Título de pantalla | 28–32 | 800 | Nombre de pantalla y encabezado principal |
| Título de bloque | 18–20 | 700 | Agenda, resultados y resumen |
| Texto principal | 15–16 | 500–600 | Nombres, objetivos y acciones |
| Texto secundario | 12–13 | 400–500 | Fechas, duración y estados |
| Métrica | 28–36 | 800 | Ganados, perdidos, efectividad |

Evitar usar mayúsculas espaciadas en todas las etiquetas. Reservarlas para estados muy cortos como `EN CURSO` o `PENDIENTE`.

### 3.4 Forma y espaciado

- Espaciado base: 8 puntos.
- Margen lateral de pantalla: 16 puntos en teléfono.
- Separación entre secciones: 24 puntos.
- Radio de superficies principales: 18–20 puntos.
- Radio de botones principales: 14 puntos.
- Altura mínima táctil: 44 puntos.
- Las filas de acceso rápido deben tener una separación clara y un área táctil amplia.
- Las tarjetas no deben tener sombra por defecto; usar borde y contraste de superficie.

## 4. Arquitectura de Inicio

La pantalla debe dejar de ser una lista uniforme de tarjetas y pasar a una composición de bloques con importancia diferente.

```text
┌────────────────────────────────┐
│ Líbero                 ● Estado │
│ Buenos días, Diego             │
│ Halcones FIME                  │
├────────────────────────────────┤
│ 3 partidos   2 ganados  1 perdido│
│ [          + Nuevo partido    ] │
├────────────────────────────────┤
│ Agenda de hoy                  │
│ 18:00  Recepción y cobertura   │
│        90 min · 12 jugadoras   │
│                                │
│ 20:30  Partido en curso        │
│        vs Tigres · Continuar   │
├────────────────────────────────┤
│ Actividad reciente             │
│ ✓ Victoria vs Linces     3–0   │
│ + Nueva jugadora               │
├────────────────────────────────┤
│ Roster                         │
│ [A] [M] [S] [+9]        Ver →  │
└────────────────────────────────┘
```

### 4.1 Encabezado

Debe mostrar:

- marca `Líbero` o un identificador visual pequeño;
- nombre del equipo;
- saludo breve usando el nombre del entrenador cuando exista;
- estado de sincronización, por ejemplo `Sincronizado`, `Sin conexión` o `Pendiente`;
- acceso para cerrar sesión, conservando la confirmación actual.

No convertir el estado de conexión en una alerta permanente. Debe ser discreto cuando todo está correcto y visible cuando requiere atención.

### 4.2 Resumen semanal

Agregar un bloque compacto con tres métricas:

- partidos jugados;
- ganados;
- perdidos.

Si todavía no hay partidos, mostrar un estado vacío útil: `Aún no hay resultados` y una acción `Crear primer partido`.

### 4.3 Acción principal

La acción `Nuevo partido` debe ser visible en Inicio y navegar al flujo existente de `Marcador`.

Debe conservar un tamaño táctil mínimo de 44 puntos y un texto explícito. No usar solamente un icono de suma.

### 4.4 Agenda de hoy

Unificar en una sola sección los eventos relevantes:

- próximo entrenamiento;
- partido en curso;
- si no hay eventos, una invitación para planear el siguiente entrenamiento.

Usar una línea temporal sencilla con hora, título, detalle y acción. La información debe leerse verticalmente sin que cada evento parezca una tarjeta independiente.

### 4.5 Actividad reciente

Mostrar dos o tres eventos recientes:

- último resultado;
- entrenamiento registrado;
- jugadora agregada o actualizada;
- partido pendiente de sincronización.

Cada evento debe tener texto suficiente para entenderse sin depender del color.

### 4.6 Roster resumido

Mostrar las iniciales o números de las jugadoras activas en una fila adaptable. La sección debe incluir:

- cantidad de jugadoras activas;
- indicador visual especial para líbero;
- acción `Ver roster`.

No mostrar todas las jugadoras con información completa en Inicio; el detalle pertenece a `Roster`.

## 5. Aplicación por pantalla

### 5.1 `app/(tabs)/inicio.tsx`

- Convertir Inicio en el centro de operaciones descrito en la sección 4.
- Conservar las fuentes actuales: `useJugadoras`, `usePartidos`, `useEntrenamientos` y `usePartido`.
- Mantener el acceso al partido en curso.
- Agregar la acción para iniciar un partido nuevo usando la ruta existente.
- Integrar visualmente los partidos pendientes de subir.
- Mantener la confirmación al cerrar sesión.
- Crear estados vacíos con acción, no solo texto informativo.

### 5.2 `app/(tabs)/marcador.tsx`

- Aplicar superficies, botones y etiquetas de la nueva dirección.
- Mantener visibles los campos `Rival`, `Números del rival`, `Modo de captura` y `Reglas`.
- Diferenciar visualmente la configuración principal de las opciones avanzadas.
- No cambiar la validación ni el comportamiento del marcador.

### 5.3 `app/partido/en-juego.tsx`

- Conservar la prioridad absoluta de los botones de punto.
- Aplicar la paleta de equipo y rival con contraste accesible.
- Mantener visible el set, marcador, saque y acciones de deshacer.
- Agrupar tiempos, sustituciones y líbero como acciones secundarias.
- No aumentar el número de pasos del flujo de captura.

### 5.4 `app/(tabs)/estadisticas.tsx`

- Convertir el resumen de temporada en un bloque de métricas más visual.
- Conservar la lista de partidos y el acceso a `Rivales` y `Temporadas`.
- Mostrar ganado/perdido con texto e icono, no únicamente con verde/rojo.
- Mantener el filtro por temporada.

### 5.5 `app/(tabs)/entrenamientos.tsx`

- Presentar próximos entrenamientos como agenda o línea temporal.
- Mantener la separación entre `Planear` e `Historial`.
- Destacar `Nuevo entrenamiento` como acción principal de esta sección.
- Usar colores de fundamento solo como apoyo y acompañarlos con texto.

### 5.6 `app/roster/index.tsx`

- Presentar el roster como una plantilla del equipo, no como una lista plana.
- Mantener número, nombre, rol y estado activa/inactiva.
- Destacar la líbero con una marca visual y textual.
- Mantener `Agregar jugadora` fijo y accesible.

## 6. Componentes compartidos

### 6.1 `Tarjeta`

Agregar variantes visuales, sin romper las llamadas existentes:

- `neutral`: información general;
- `principal`: bloque destacado;
- `agenda`: fila temporal;
- `vacio`: estado sin datos;
- `alerta`: sincronización pendiente o atención requerida.

La etiqueta debe usar sentence case por defecto. Las mayúsculas quedan reservadas para estados cortos.

### 6.2 `Boton`

Conservar las variantes actuales y revisar:

- contraste de texto;
- altura mínima de 44 puntos;
- estados presionado, deshabilitado y cargando;
- icono opcional acompañado de texto;
- diferenciación entre acción primaria y destructiva.

### 6.3 `Chips`

Agregar estado accesible de selección. Visualmente, la opción seleccionada debe tener más de una señal: fondo, borde y texto o icono.

### 6.4 Filas de agenda y actividad

Crear un componente reutilizable para:

- hora o icono;
- título;
- detalle;
- acción opcional;
- estado.

Debe poder usarse en Inicio, Entrenamientos e Historial sin duplicar estilos.

## 7. Accesibilidad y responsive

- Verificar contraste de texto y fondos con una herramienta WCAG.
- Mantener áreas táctiles de mínimo 44 puntos.
- Agregar `accessibilityRole`, `accessibilityLabel` y `accessibilityState` a chips, filas seleccionables, hojas inferiores y casillas de alineación.
- No usar color como única forma de comunicar estados.
- Probar en anchos aproximados de 320, 375 y 430 puntos.
- Probar con tamaño de texto del sistema aumentado.
- Evitar alturas fijas en bloques que contienen texto variable.
- Asegurar que el teclado no cubra botones de formularios.
- Mantener `SafeAreaView` y el comportamiento offline existente.

## 8. Estados obligatorios

Cada pantalla modificada debe definir visualmente:

- cargando;
- sin datos;
- datos disponibles;
- error recuperable;
- sin conexión;
- datos pendientes de sincronización;
- acción presionada;
- acción deshabilitada;
- operación en curso.

Los estados vacíos deben indicar qué ocurre y cuál es la siguiente acción. Ejemplo:

> Aún no hay entrenamientos programados.  
> `Planear entrenamiento`

## 9. Restricciones de implementación

- Trabajar desde una rama de funcionalidad, nunca directamente en `main`.
- Antes de editar, revisar `git status` y preservar cambios existentes.
- No modificar contratos de Firebase ni lógica pura del dominio.
- No eliminar la persistencia local ni el soporte sin conexión.
- Reutilizar componentes existentes antes de crear otros nuevos.
- Centralizar colores y constantes visuales.
- Mantener nombres de variables y funciones en `camelCase`.
- Mantener comentarios del código en español cuando sean necesarios.
- No agregar dependencias de fuentes o UI sin documentar su impacto.

## 10. Orden recomendado de desarrollo

### Fase 1 — Sistema visual

1. Actualizar tokens de color, espaciado, radios y tipografía.
2. Ajustar `Tarjeta`, `Boton` y `Chips`.
3. Validar contraste y estados interactivos.

### Fase 2 — Inicio

1. Implementar el nuevo encabezado.
2. Agregar resumen semanal.
3. Agregar CTA `Nuevo partido`.
4. Construir agenda de hoy.
5. Agregar actividad reciente y roster resumido.

### Fase 3 — Aplicación transversal

1. Aplicar superficies y jerarquía en Marcador.
2. Ajustar Estadísticas.
3. Ajustar Entrenamientos.
4. Ajustar Roster.
5. Revisar estados vacíos, offline y pendientes.

### Fase 4 — Accesibilidad y verificación

1. Añadir roles y estados accesibles.
2. Probar tamaños de pantalla y texto aumentado.
3. Ejecutar pruebas existentes.
4. Probar manualmente los flujos principales en teléfono.

## 11. Criterios de aceptación

- [ ] Inicio tiene una jerarquía visual clara y no presenta todas las secciones como tarjetas equivalentes.
- [ ] `Nuevo partido` es visible desde Inicio.
- [ ] El partido en curso se identifica en menos de dos segundos.
- [ ] El estado de sincronización se entiende sin depender únicamente de color.
- [ ] Los estados vacíos tienen una acción directa.
- [ ] Marcador conserva la captura rápida y no agrega pasos.
- [ ] Los botones azul y naranja cumplen contraste suficiente.
- [ ] Las pantallas funcionan en teléfonos pequeños y con texto aumentado.
- [ ] Chips, filas, hojas y alineación comunican su estado a lectores de pantalla.
- [ ] El modo offline continúa funcionando.
- [ ] No se modifican backend, Firebase ni modelos de datos.
- [ ] `npm test` pasa.
- [ ] `npx tsc --noEmit` pasa.
- [ ] `npx expo lint` pasa.

## 12. Referencias existentes

- `README.md`
- `docs/superpowers/specs/2026-10-22-voleibol-app-design.md`
- `docs/superpowers/plans/2026-11-04-revision-y-pendientes.md`
- `src/constants/colores.ts`
- `src/components/Tarjeta.tsx`
- `src/components/Boton.tsx`
- `src/components/Chips.tsx`
- `src/components/TarjetaPartido.tsx`
- `src/components/HojaOpciones.tsx`
- `app/(tabs)/inicio.tsx`
- `app/(tabs)/marcador.tsx`
- `app/partido/en-juego.tsx`
- `app/(tabs)/estadisticas.tsx`
- `app/(tabs)/entrenamientos.tsx`
- `app/roster/index.tsx`
