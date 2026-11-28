// Jugadora del roster, guardada en entrenadores/{uid}/jugadoras/{id}
export type Rol = "colocadora" | "opuesta" | "central" | "receptora" | "libero";

export interface Jugadora {
  id: string;
  nombre: string;
  numero: number;
  rol: Rol;
  activa: boolean;
}

export const ETIQUETAS_ROL: Record<Rol, string> = {
  colocadora: "Colocador",
  opuesta: "Opuesto",
  central: "Central",
  receptora: "Receptor-atacante",
  libero: "Líbero",
};
