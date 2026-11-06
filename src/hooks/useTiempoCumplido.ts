// Indica si ya pasaron cierta cantidad de milisegundos desde que se montó el componente.
// Inicio lo usa para no mostrar "Sin conexión" en los primeros segundos, mientras Firestore se conecta.
import { useEffect, useState } from "react";

export function useTiempoCumplido(milisegundos: number): boolean {
  const [cumplido, setCumplido] = useState(false);

  useEffect(() => {
    const temporizador = setTimeout(() => setCumplido(true), milisegundos);
    return () => clearTimeout(temporizador);
  }, [milisegundos]);

  return cumplido;
}
