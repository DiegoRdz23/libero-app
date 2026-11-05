// Junta una lista guardada en el teléfono con la que acaba de llegar de Firestore.
// Es genérica: la usan el roster, los partidos, las temporadas y los entrenamientos.
// - Si los datos vienen del servidor, son la lista completa y reemplazan a la guardada.
// - Si vienen de la caché de Firestore (sin señal), pueden estar incompletos: en React Native esa
//   caché vive en memoria y al reabrir la app está vacía. Por eso solo se agregan o actualizan
//   elementos, sin borrar los que ya estaban guardados en el teléfono.
export function combinarPorId<T extends { id: string }>(guardado: T[], recibido: T[], desdeServidor: boolean): T[] {
  if (desdeServidor) return [...recibido];

  const porId = new Map(guardado.map((elemento) => [elemento.id, elemento]));
  for (const elemento of recibido) porId.set(elemento.id, elemento);
  return [...porId.values()];
}
