# Voleibol

App móvil (Android e iOS) para entrenadores de voleibol de sala: marcador, estadísticas y entrenamientos.

## Requisitos

- Node.js 22.18 o superior
- Expo Go en el teléfono
- Un proyecto de Firebase con Authentication (correo y contraseña) y Firestore

## Puesta en marcha (PowerShell)

```powershell
npm install
Copy-Item .env.example .env   # pega aquí los valores de Firebase Console
npx expo start
```

## Pruebas

```powershell
npm test
```

Las pruebas cubren la lógica del marcador (`src/marcador/`) y se corren con el ejecutor de pruebas de Node.

## Documentos

- Diseño: `docs/superpowers/specs/2026-10-22-voleibol-app-design.md`
- Plan de Inicio y Marcador: `docs/superpowers/plans/2026-10-22-inicio-y-marcador.md`
