# Diseño: edición del equipo, captura de partidos desde hoja y gráfica de ventaja

Fecha: 2026-11-28 · Equipo: Mecánica (FIME, varonil)

## 1. Intención

El profesor entrega hojas de anotación FIVB y registros punto por punto de partidos ya jugados. Hoy la app solo registra partidos en vivo, no deja cambiar el nombre del equipo después del registro y no permite borrar jugadores. Para cargar el partido contra FARQ hubo que hacer una pantalla temporal. Este cambio cubre esos tres huecos y agrega una gráfica que muestra cómo evolucionó cada set.

## 2. Alcance

| Parte | Qué hace |
|---|---|
| A. Nombre del equipo | Ícono de lápiz junto al nombre del equipo en Inicio; abre un cuadro para editarlo |
| B. Borrar jugador | Botón "Eliminar jugador" al final de la ficha del jugador en Roster, con confirmación |
| C. Capturar partido de hoja | Pantalla nueva para registrar un partido terminado con fecha, rival, reglas, jugadores y marcador de cada set |
| D. Gráfica de ventaja | En el detalle del partido, una línea por set que sube cuando anota Mecánica y baja cuando anota el rival |

**Fuera de alcance:** asignar puntos a jugadores en la captura de hoja, capturar punto por punto desde hoja, renombrar identificadores internos (`Jugadora`, colección `jugadoras`).

**Anti-objetivos:** que la gráfica muestre un orden de puntos inventado; que borrar un jugador altere estadísticas pasadas.

## 3. Enfoques considerados

**Captura de partido de hoja**

| Enfoque | Ventaja | Desventaja |
|---|---|---|
| Marcador por set (elegido) | ~1 minuto por partido; las estadísticas actuales salen iguales | No guarda el orden de los puntos |
| Punto por punto | Permite comparar contra el registro y guarda el orden | ~100 toques por partido |

Se eligió marcador por set porque ninguna estadística actual usa el orden de los puntos y el registro del profesor no indica quién anotó.

**Gráfica**

| Enfoque | Ventaja | Desventaja |
|---|---|---|
| Línea de ventaja (elegido) | Rachas y remontadas visibles de un vistazo | Requiere explicar que el centro es empate |
| Dos líneas de marcador | Se entiende sin explicación | En sets cerrados las líneas se enciman |

## 4. Diseño

### A. Nombre del equipo
- `src/services/auth.ts`: nueva función `cambiarNombreEquipo(uid, nombre)` que actualiza `entrenadores/{uid}.nombreEquipo` sin esperar al servidor (para funcionar sin señal).
- `SesionContext`: nueva acción `cambiarNombreEquipo(nombre)` que actualiza Firestore, la copia del perfil en el teléfono y el estado en memoria (mismo patrón que `cambiarTemporadaActiva`).
- Inicio: lápiz junto al nombre; cuadro de edición con validación de nombre no vacío (máximo 40 caracteres).
- Los partidos anteriores muestran el nombre nuevo porque lo leen del perfil.

### B. Borrar jugador
- `src/services/jugadoras.ts`: nueva función `eliminarJugadora(uid, id)`.
- `app/roster/[id].tsx`: botón destructivo, solo al editar, con `Alert` de confirmación ("¿Eliminar a {nombre}? Sus estadísticas en partidos pasados se conservan.").
- Los partidos pasados no cambian porque cada uno guarda su propia copia de la plantilla.

### C. Capturar partido de hoja
- Entrada: botón secundario "Capturar partido ya jugado" en la pestaña Marcador.
- Pantalla `app/partidos/capturar.tsx` con: fecha (selector de fecha ya usado en entrenamientos), rival (con sugerencias de rivales anteriores), preset de reglas, jugadores que participaron (mínimo 6, de los activos del roster) y marcador de cada set.
- Lógica pura en `src/marcador/captura.ts` (con pruebas):
  - `validarSets(reglas, sets)`: revisa que cada set sea válido según las reglas (el ganador llega a los puntos del set con diferencia mínima, o gana por exactamente la diferencia mínima si se pasó) y que el partido termine justo en el último set.
  - `eventosDesdeMarcador(reglas, alineacion, sets)`: genera los eventos `inicioSet` y `punto` (nuestros como `sinAsignar`, del rival como `meritoRival`). Los puntos se intercalan y el último punto es del ganador, para que el set no termine antes de tiempo.
- La alineación de cada set son los 6 primeros jugadores elegidos; la lógica del marcador la exige, pero no afecta estadísticas.
- `Partido` agrega el campo opcional `capturadoDeHoja?: boolean`. Se guarda como pendiente en el teléfono y se sube igual que un partido en vivo.
- Modo de captura: escuela. El partido se guarda en la temporada activa; la hora se fija a las 12:00 del día elegido.

### D. Gráfica de ventaja
- Dependencia nueva: `react-native-svg` (instalada con `npx expo install`, compatible con Expo Go).
- Lógica pura en `src/estadisticas/ventaja.ts` (con pruebas): `ventajaPorSet(partido)` regresa, por set, la lista de diferencias (Mecánica − rival) después de cada punto, empezando en 0.
- Componente `src/components/GraficaVentaja.tsx`: una gráfica por set con línea de empate al centro, color de Mecánica arriba y del rival abajo, etiqueta del set y marcador final, y texto accesible con la ventaja máxima de cada equipo.
- Se muestra en `app/partidos/[id].tsx` debajo de "Marcador por set". Se oculta cuando `capturadoDeHoja` es verdadero.
- Funciona para el partido contra FARQ y para cualquier partido capturado en vivo.

## 5. Decisiones del implementador (no de Diego)
- Ubicación de la entrada de captura (pestaña Marcador) y de la ruta (`app/partidos/capturar.tsx`).
- Alineación implícita con los 6 primeros jugadores elegidos.
- Límite de 40 caracteres en el nombre del equipo.
- Estilo visual de la gráfica, siguiendo los colores de equipo del marcador (`colores.azulNuestro` / `colores.naranjaRival`).
- Edición del nombre del equipo en línea dentro del encabezado de Inicio (campo + Guardar/Cancelar), porque `Alert.prompt` solo existe en iOS.

## 6. Verificación
`npm test`, `npx tsc --noEmit` y `npx expo lint` en verde; revisión manual en Expo Go del detalle del partido contra FARQ y de una captura de hoja de prueba.
