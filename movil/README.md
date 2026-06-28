# MindCare - Aplicación móvil

Aplicación móvil de apoyo emocional y salud mental construida con Expo SDK 56, React Native y Expo Router.

## Ejecutar en desarrollo

Desde la raíz del repositorio:

```bash
cd movil
npm start
```

Opciones rápidas:

```bash
npm run ios      # abre iOS Simulator si está disponible
npm run android  # abre Android Emulator si está disponible
npm run web      # abre versión web
```

También puedes usar Expo Go escaneando el QR que muestra `npm start`.

## Estructura importante

- `src/app/`: rutas de Expo Router. Esta carpeta debe llamarse `app` por convención del framework.
- `src/components/`: componentes reutilizables.
- `src/constants/theme.ts`: design system de MindCare.
