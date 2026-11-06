// Biblioteca precargada de ejercicios.
// Los 16 primeros vienen del catálogo del documento base (sección 8.3), que solo da nombre, nivel e idea
// central; el objetivo, la descripción y el material los redactó Claude y los revisa Diego (spec 5.5).
// Los 2 últimos (vuelta a la calma) se agregaron porque el catálogo no trae ejercicios para esa parte
// de la sesión, que sí pide la estructura de la sección 8.2.
import type { Ejercicio, Fundamento, Nivel } from "./tipos";

export const ETIQUETAS_FUNDAMENTO: Record<Fundamento, string> = {
  calentamiento: "Calentamiento",
  saque: "Saque",
  recepcion: "Recepción",
  colocacion: "Colocación",
  ataque: "Ataque",
  bloqueo: "Bloqueo",
  defensa: "Defensa",
  juego: "Juego",
  vueltaCalma: "Vuelta a la calma",
};

// Color del título de cada fundamento en la biblioteca y al agregar ejercicios.
// Son tonos oscuros para que el texto se lea sobre el fondo (#F3F0E8) y las tarjetas (#FFFDF7) con un
// contraste de al menos 4.5:1, el mínimo de accesibilidad para texto normal.
export const COLORES_FUNDAMENTO: Record<Fundamento, string> = {
  calentamiento: "#8C6011", // ocre
  saque: "#3c6590", // azul
  recepcion: "#3d6b3d", // verde
  colocacion: "#6b4c8c", // morado
  ataque: "#a64b3c", // terracota
  bloqueo: "#3f4a55", // carbón
  defensa: "#2c6b6c", // verde azulado
  juego: "#87531c", // café
  vueltaCalma: "#625f59", // gris
};

// Orden de los fundamentos en las listas: el de una sesión (calentamiento, técnica, juego y vuelta a la calma)
export const ORDEN_FUNDAMENTOS = Object.keys(ETIQUETAS_FUNDAMENTO) as Fundamento[];

export const ETIQUETAS_NIVEL: Record<Nivel, string> = {
  todos: "Todos los niveles",
  principiante: "Principiante",
  intermedio: "Intermedio",
  avanzado: "Avanzado",
};

export const BIBLIOTECA: Ejercicio[] = [
  // ---------- Calentamiento ----------
  {
    id: "pepper",
    nombre: "Pepper en parejas",
    fundamento: "calentamiento",
    nivel: "todos",
    objetivo: "Activar el cuerpo y afinar el control de balón encadenando pase, colocación y remate.",
    descripcion:
      "En parejas, a 4–5 m de distancia. La jugadora A da pase de antebrazos a B; B coloca con dedos hacia arriba y A remata controlado hacia B, que defiende y reinicia. Cambiar de papeles cada 10 contactos sin que caiga el balón.",
    material: "1 balón por pareja.",
    minutosSugeridos: 8,
  },
  {
    id: "malabares",
    nombre: "Malabares individuales",
    fundamento: "calentamiento",
    nivel: "principiante",
    objetivo: "Familiarizarse con el contacto del balón con antebrazos y dedos.",
    descripcion:
      "Cada jugadora controla el balón sobre sí misma alternando un toque de antebrazos y uno de dedos. Variantes: sentarse y levantarse sin perder el balón, desplazarse por la cancha o subir la altura del toque.",
    material: "1 balón por jugadora.",
    minutosSugeridos: 5,
  },

  // ---------- Saque ----------
  {
    id: "saque-zonas",
    nombre: "Saque a zonas",
    fundamento: "saque",
    nivel: "todos",
    objetivo: "Mejorar la precisión del saque hacia las zonas 1, 5 y 6.",
    descripcion:
      "Se colocan aros o conos en las zonas 1, 5 y 6 del lado contrario. Cada jugadora saca una serie de 10 a la zona que indique quien entrena y cuenta sus aciertos. Rotar de zona en cada serie.",
    material: "Balones suficientes (ideal 1 por jugadora), 3 aros o 6 conos.",
    minutosSugeridos: 10,
  },
  {
    id: "saque-presion",
    nombre: "Saque bajo presión",
    fundamento: "saque",
    nivel: "intermedio",
    objetivo: "Ganar consistencia en el saque en condiciones parecidas a las del partido.",
    descripcion:
      "Por equipos: cada saque que cae en la zona marcada suma un punto y cada saque fallado resta uno. Gana el primer equipo en llegar a 10. Para subir la presión, un error regresa el marcador del equipo a cero.",
    material: "Balones, conos para marcar la zona objetivo.",
    minutosSugeridos: 10,
  },

  // ---------- Recepción ----------
  {
    id: "recepcion-trios",
    nombre: "Recepción en tríos",
    fundamento: "recepcion",
    nivel: "todos",
    objetivo: "Recibir el saque con precisión hacia la zona de la colocadora.",
    descripcion:
      "En tríos: una jugadora saca, otra recibe y la tercera, en zona 2–3, hace de colocadora objetivo y atrapa el balón. Se cuentan las recepciones que llegan a la colocadora sin que se desplace más de un paso. Rotar cada 8 saques.",
    material: "2–3 balones por trío.",
    minutosSugeridos: 12,
  },
  {
    id: "recepcion-w",
    nombre: "Recepción en W o en línea de 3",
    fundamento: "recepcion",
    nivel: "intermedio",
    objetivo: "Organizar la recepción en equipo, con comunicación y reparto de zonas.",
    descripcion:
      "Cinco (en W) o tres (en línea) receptoras contra saque real. Antes de cada saque se dice en voz alta quién cubre cada zona; la jugadora que toma el balón grita \"¡mía!\". Se anotan las recepciones buenas sobre el total para comparar entre sesiones.",
    material: "Balones suficientes, cancha completa.",
    minutosSugeridos: 15,
  },

  // ---------- Colocación ----------
  {
    id: "colocacion-objetivos",
    nombre: "Colocación a objetivos",
    fundamento: "colocacion",
    nivel: "todos",
    objetivo: "Colocar con precisión y altura a zona 4, zona 2 y al centro.",
    descripcion:
      "Quien entrena lanza el balón a la colocadora, que coloca a la zona indicada, donde una compañera atrapa el balón o un aro marca el objetivo. Alternar zonas sin aviso previo para trabajar la orientación del cuerpo.",
    material: "Balones, 3 aros o compañeras como objetivo.",
    minutosSugeridos: 12,
  },
  {
    id: "colocacion-pases-imperfectos",
    nombre: "Colocación ante pases imperfectos",
    fundamento: "colocacion",
    nivel: "avanzado",
    objetivo: "Resolver el juego fuera de sistema cuando la recepción no llega a la zona ideal.",
    descripcion:
      "Quien entrena lanza balones desde distintas zonas y a distintas alturas, lejos de la red. La colocadora se desplaza, se orienta y coloca a zona 4 con altura suficiente para que la atacante pueda rematar.",
    material: "Balones suficientes.",
    minutosSugeridos: 12,
  },

  // ---------- Ataque ----------
  {
    id: "ataque-zona4",
    nombre: "Fila de ataque desde zona 4",
    fundamento: "ataque",
    nivel: "todos",
    objetivo: "Mecanizar la carrera de impulso, el salto y el golpe de remate.",
    descripcion:
      "Las atacantes hacen fila en zona 4. Quien entrena (o la colocadora) coloca y cada jugadora remata y regresa a la fila. Empezar con carrera de 2 pasos y pasar a 3 o 4 pasos; marcar zonas del lado contrario para dirigir el remate.",
    material: "Balones suficientes, red a la altura reglamentaria.",
    minutosSugeridos: 15,
  },
  {
    id: "ataque-contra-bloqueo",
    nombre: "Ataque contra bloqueo de 1 y de 2",
    fundamento: "ataque",
    nivel: "intermedio",
    objetivo: "Leer el bloqueo y elegir entre rematar fuerte, buscar la línea o fintar.",
    descripcion:
      "Igual que la fila de ataque, pero con una bloqueadora del otro lado; después, con dos. La atacante debe evitar el bloqueo: rematar por la línea o la diagonal, usar el bloqueo (block-out) o fintar al hueco.",
    material: "Balones, red reglamentaria.",
    minutosSugeridos: 15,
  },

  // ---------- Bloqueo ----------
  {
    id: "bloqueo-desplazamientos",
    nombre: "Desplazamientos laterales con salto en la red",
    fundamento: "bloqueo",
    nivel: "todos",
    objetivo: "Dominar el desplazamiento lateral y la posición de manos en el bloqueo.",
    descripcion:
      "Las jugadoras se desplazan a lo largo de la red con pasos laterales o cruzados y saltan a bloquear en zona 4, 3 y 2, con las manos firmes y pasando por encima de la red sin tocarla. Repetir en ambos sentidos.",
    material: "Red reglamentaria; opcional, un balón sostenido por quien entrena del otro lado.",
    minutosSugeridos: 8,
  },
  {
    id: "bloqueo-lectura",
    nombre: "Lectura de la colocadora",
    fundamento: "bloqueo",
    nivel: "avanzado",
    objetivo: "Anticipar a dónde colocará la colocadora rival y llegar a tiempo al bloqueo.",
    descripcion:
      "Del otro lado, una colocadora elige entre zona 4, zona 2 o el central. Las bloqueadoras observan su cuerpo y el balón, se desplazan a la opción elegida y forman el bloqueo. Se cuentan los bloqueos que llegan a tiempo.",
    material: "Balones, red reglamentaria, colocadora y atacantes del otro lado.",
    minutosSugeridos: 15,
  },

  // ---------- Defensa ----------
  {
    id: "defensa-plataforma",
    nombre: "Defensa desde plataforma",
    fundamento: "defensa",
    nivel: "todos",
    objetivo: "Mejorar la postura baja y la reacción ante balones atacados.",
    descripcion:
      "Quien entrena, de pie sobre una plataforma o banco del otro lado de la red, remata a las defensoras en zonas 1, 6 y 5. El balón defendido debe subir alto hacia la zona 3 para que pueda colocarse.",
    material: "Balones, plataforma o banco estable.",
    minutosSugeridos: 12,
  },
  {
    id: "defensa-contraataque",
    nombre: "Defensa y contraataque",
    fundamento: "defensa",
    nivel: "intermedio",
    objetivo: "Encadenar defensa, colocación y ataque (transición o fase K2).",
    descripcion:
      "Quien entrena ataca; el equipo defiende, la colocadora organiza y se contraataca por zona 4 o zona 2. Se gana un punto por cada contraataque que termina en el campo rival.",
    material: "Balones, cancha completa.",
    minutosSugeridos: 15,
  },

  // ---------- Juego ----------
  {
    id: "juego-reducido",
    nombre: "3 vs 3 o 4 vs 4 en cancha reducida",
    fundamento: "juego",
    nivel: "todos",
    objetivo: "Dar más contactos por jugadora en situación de juego real.",
    descripcion:
      "Partidos cortos (a 15 puntos) en media cancha o cancha reducida, con 3 o 4 jugadoras por equipo. Rotan en cada saque ganado. Se puede exigir los tres toques antes de pasar el balón.",
    material: "Balones, conos para reducir la cancha.",
    minutosSugeridos: 20,
  },
  {
    id: "juego-puntuacion-especial",
    nombre: "Partido con puntuación especial",
    fundamento: "juego",
    nivel: "intermedio",
    objetivo: "Reforzar un objetivo concreto dentro del juego.",
    descripcion:
      "Partido 6 vs 6 donde ciertas acciones valen doble; por ejemplo, el punto conseguido atacando después de una recepción perfecta. La regla se cambia según el objetivo de la sesión.",
    material: "Balones, cancha completa.",
    minutosSugeridos: 20,
  },

  // ---------- Vuelta a la calma (agregados) ----------
  {
    id: "calma-trote-respiracion",
    nombre: "Trote suave y respiración",
    fundamento: "vueltaCalma",
    nivel: "todos",
    objetivo: "Bajar poco a poco la frecuencia cardiaca al terminar la parte principal.",
    descripcion:
      "Dos o tres vueltas a la cancha trotando suave, pasando a caminar. Al final, de pie, cinco respiraciones profundas inhalando por la nariz y exhalando lento por la boca.",
    material: "Ninguno.",
    minutosSugeridos: 5,
  },
  {
    id: "calma-estiramientos",
    nombre: "Estiramientos guiados",
    fundamento: "vueltaCalma",
    nivel: "todos",
    objetivo: "Recuperar movilidad y prevenir molestias en hombro, rodilla y tobillo.",
    descripcion:
      "Estiramientos suaves y sostenidos de 20–30 segundos: hombros y brazos, cuádriceps, isquiotibiales, pantorrillas y tobillos. Sin rebotes ni dolor.",
    material: "Colchonetas (opcional).",
    minutosSugeridos: 10,
  },
];

export function buscarEjercicio(id: string): Ejercicio | undefined {
  return BIBLIOTECA.find((e) => e.id === id);
}

// Ejercicios agrupados por fundamento en el orden de una sesión. Si se indica un fundamento
// (por ejemplo, el que corresponde al bloque que se está armando), su grupo va primero.
export function ejerciciosPorFundamento(primero: Fundamento | null): Ejercicio[] {
  const orden = primero ? [primero, ...ORDEN_FUNDAMENTOS.filter((f) => f !== primero)] : ORDEN_FUNDAMENTOS;
  return orden.flatMap((fundamento) => BIBLIOTECA.filter((e) => e.fundamento === fundamento));
}
