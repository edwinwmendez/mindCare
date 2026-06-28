# MindCare

MindCare es una app móvil de apoyo emocional. La hice como proyecto para el curso de
Taller de Proyectos II, esperando que sea de ayuda para muchas personas. En la universidad uno pasa por rachas de estrés, ansiedad o desánimo, y no siempre hay con quién hablar en el
momento justo.

No busca reemplazar a un psicólogo —dentro de la app lo dejo claro—, pero sí dar un
primer lugar donde desahogarte, registrar cómo te sientes y tener algunas herramientas a
la mano.

Por dentro es React Native con Expo, y se apoya en Supabase para las cuentas, la base de
datos y un chat con IA que corre del lado del servidor (así las claves nunca llegan al
teléfono).

## Qué se puede hacer

- **Crear cuenta e iniciar sesión** con correo y contraseña (incluye recuperación) o con
  Google. Las contraseñas las gestiona Supabase Auth, no la app.
- **Chatear** con un asistente: primero eliges el tema —estrés, ansiedad, tristeza,
  relaciones, autoestima o algo general— y de ahí conversas. Las respuestas son cortas y,
  si el mensaje suena a crisis, te deriva a la Línea 113.
- **Evaluarte** con los cuestionarios PHQ-9 y GAD-7, que calculan un nivel de riesgo y, si
  corresponde, sugieren buscar ayuda profesional.
- **Hacer ejercicios** de respiración (4-7-8, box breathing) y un escaneo corporal, con su
  temporizador guiado.
- **Ver tu perfil, tu historial y tu progreso**: lo que has conversado, tus evaluaciones y
  cómo van cambiando con el tiempo.

## Cómo levantarlo

El código de la app está en la carpeta `movil/`. Necesitas Node y, de preferencia, un
emulador o tu propio teléfono.

```bash
cd movil
npm install
npm start
```

Con eso puedes abrirlo en Android o iOS (`npm run android` / `npm run ios`) o escanear el
QR con Expo Go.

Un detalle importante: el **login con Google** y las **notificaciones** solo funcionan en
un _development build_ (`npx expo run:android` o `run:ios`), no en Expo Go, porque
dependen de módulos nativos.

### Variables de entorno

La app necesita un archivo `movil/.env.local` (no está en el repo, por seguridad). En
`movil/.env.example` están las variables que hay que llenar; las dos que usa el cliente
son:

```
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
```

Las claves de los modelos (Groq y Gemini) y la service role de Supabase **no** van en la
app: se configuran como secretos de la Edge Function.

## Lo que usé

- React Native + Expo (SDK 56) y Expo Router para la navegación.
- TypeScript en todo el proyecto.
- Supabase: Auth, PostgreSQL con políticas RLS y una Edge Function (Deno) para el chat.
- react-hook-form + zod para los formularios.

## Estado del proyecto

Es un proyecto de curso, así que sigue en desarrollo. Ya funcionan la autenticación, el
chat, la detección, el perfil, los ejercicios, el historial y el progreso. Todavía hay
cosas por pulir y otras en el roadmap, como gráficas más completas y afinar las
notificaciones.

## Una aclaración

MindCare es una herramienta de apoyo y orientación, no un servicio de salud mental ni un
sustituto de atención profesional. Si la estás pasando mal, por favor busca ayuda: en
Perú, la **Línea 113 (opción 5)** atiende gratis y las 24 horas.

---

Edwin Méndez — Taller de Proyectos II.
