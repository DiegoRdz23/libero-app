// Inicializa Firebase (Auth y Firestore) con las llaves del archivo .env.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp } from "firebase/app";
import { getReactNativePersistence, initializeAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

export const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// Avisa en consola si falta alguna llave, para no depurar errores raros de Firebase
const llavesFaltantes = Object.entries(firebaseConfig)
  .filter(([, valor]) => !valor)
  .map(([llave]) => llave);

if (llavesFaltantes.length > 0) {
  console.warn(
    `[Voleibol] Falta configuración de Firebase (${llavesFaltantes.join(", ")}). ` +
      "Copia `.env.example` a `.env` y pega los valores de Firebase Console.",
  );
}

const app = initializeApp(firebaseConfig);

// La sesión se guarda en AsyncStorage para que no haya que iniciar sesión cada vez
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);

export default app;
