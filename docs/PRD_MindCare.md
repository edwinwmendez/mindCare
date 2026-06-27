# PRD - MindCare
### Documento de Requisitos del Producto (Product Requirements Document)

| Campo | Detalle |
|-------|---------|
| **Producto** | MindCare - Aplicación móvil de apoyo emocional y salud mental |
| **Versión del PRD** | 1.3 - alineada al estado real del proyecto |
| **Fecha de revisión** | 27 de junio de 2026 |
| **Fuente académica** | PA3_Mendez_Echevarria_Edwin - Producto Académico N° 3 |
| **Autor** | Edwin Wilson Méndez Echevarría |
| **Curso** | Taller de Proyectos 2 - Universidad Continental (NRC 37042) |
| **Stack** | React Native + Expo SDK 56 · TypeScript · Supabase (PostgreSQL/Auth/RLS/Edge Functions) · Groq/Gemini vía Edge Function |
| **Carpeta del proyecto** | `/Volumes/Datos/Universidad/202610/Taller de Proyectos II/mindCare/movil/` |
| **Plataformas** | Android 10+ · iOS 14+ |
| **Estado** | Proyecto creado, dependencias instaladas, design system listo, 4 pantallas base construidas. |

> **Principio rector.** MindCare es una herramienta de apoyo, autocuidado, detección temprana y derivación. **No diagnostica, no prescribe y no reemplaza atención profesional de salud mental.**

---

## Estado actual del proyecto (27/06/2026)

### ✅ Completado

| Capa | Qué existe |
|------|-----------|
| Proyecto base | `npx create-expo-app` con SDK 56, TypeScript, Expo Router |
| Dependencias instaladas | Supabase, AsyncStorage, URL Polyfill, Expo Notifications, react-hook-form, zod, expo-font, @expo-google-fonts, react-native-reanimated |
| Design system | `src/constants/theme.ts` — colores, tipografía, spacing, radios, sombras, dark mode |
| Navegación | 4 tabs nativos (Inicio, Chat, Detección, Perfil) con `NativeTabs` de Expo Router SDK 56 |
| Pantalla Inicio | Hero con mood selector, tarjetas de acceso rápido, card de recomendación |
| Pantalla Chat | Burbujas de conversación, indicador de escritura, barra de envío (UI estática) |
| Pantalla Detección | 299 líneas — cuestionario UI |
| Pantalla Perfil | 116 líneas — perfil UI |
| Componentes UI | Button, Card, QuickActionCard, ScreenContainer, StatusChip, AppTabs, Logo, ThemedText |
| Servicios | `src/services/supabase.ts` (cliente + tipos), `src/services/llm.ts` (capa de abstracción) |
| Utils | `src/utils/phq9.ts` (scoring PHQ-9), `src/utils/gad7.ts` (scoring GAD-7) |
| Edge Function | `supabase/functions/chat/index.ts` (proxy Groq → Gemini, protocolo de crisis) |
| Entorno | `.env.example` creado, `.env.local` en gitignore |

### 🔲 Pendiente de implementar (por sprint)

| Sprint | HU | Qué falta |
|--------|----|-----------|
| 1 | HU01, HU02, HU03 | Pantallas de auth (registro, login, recuperar contraseña), integración con Supabase Auth |
| 2 | HU04, HU05, HU06 | Perfil funcional con Supabase, chat conectado a la Edge Function, selector de categoría |
| 3 | HU07, HU08, HU09 | Ejercicios guiados, historial de sesiones, calificación post-sesión |
| 4 | HU10, HU11, HU12 | Cuestionario funcional con scoring, pantalla resultado, derivación |
| 5 | HU13, HU14 | Panel de progreso con gráficas, recordatorios push |
| Config | — | Crear proyecto en Supabase, tablas, políticas RLS, variables de entorno |

---

## Índice

1. Visión del producto
2. Problema, objetivos e indicadores
3. Usuarios objetivo
4. Alcance, restricciones y supuestos
5. Organización del proyecto
6. Requisitos funcionales y no funcionales
7. Épicas, historias de usuario y backlog
8. Criterios de aceptación detallados
9. Producto Mínimo Viable (PMV)
10. Estrategia de pruebas y tests de aceptación
11. Arquitectura técnica
12. Modelo de datos
13. Design System
14. Librería de componentes
15. Pantallas, navegación y flujo principal
16. Integraciones
17. Métricas del proyecto y de rendimiento
18. Estructura de carpetas del proyecto
19. Configuración del entorno (Supabase + variables)
20. Roadmap por sprints
21. Seguridad, privacidad y protocolo de cuidado
22. Matriz de trazabilidad
23. Checklist de prototipo y exposición
24. Decisiones abiertas y riesgos
25. Referencias verificadas

---

## 1. Visión del producto

MindCare brinda acompañamiento emocional accesible, continuo y privado mediante:

- Un chatbot terapéutico con IA orientado a TCC.
- Cuestionarios validados PHQ-9 y GAD-7 para detección temprana.
- Recomendaciones y derivación a recursos profesionales ante riesgo elevado.
- Seguimiento emocional con gráficas, historial y recordatorios.

**MindCare no diagnostica, no prescribe y no reemplaza atención profesional.**

---

## 2. Problema, objetivos e indicadores

### 2.1 Problema

Acceso limitado, costoso y discontinuo a salud mental para jóvenes universitarios y trabajadores peruanos. Causas: escasez de profesionales públicos, alto costo privado, estigma, ausencia de herramientas digitales de detección temprana e incompatibilidad de horarios.

### 2.2 Objetivo general

Desarrollar MindCare para brindar acompañamiento personalizado, continuo y accesible, logrando reducción del 30% en síntomas de estrés y satisfacción > 80% en los primeros 6 meses.

### 2.3 Indicadores

| Indicador | Meta | Método | Momento |
|-----------|------|--------|---------|
| Mejora emocional percibida | >= 70% de usuarios activos | Comparación PHQ-9/GAD-7 inicio vs 30 días | Primer mes de uso |
| Usabilidad | SUS > 75 | Prueba SUS con 20 usuarios | Antes del lanzamiento |
| Satisfacción | > 80% | Calificación post-sesión + encuesta | Primeros 6 meses |
| Reducción de síntomas | 30% | Variación de puntajes | Primeros 6 meses |

> SUS del RNF (>= 70, 10 usuarios) es el mínimo aceptable. El objetivo de producto (> 75, 20 usuarios) es más exigente.

### 2.4 Objetivos específicos SMART

| ID | Objetivo | Plazo | Indicador |
|----|----------|-------|-----------|
| OE1 | Chatbot TCC con >= 50 flujos conversacionales | Sprints 2-3 | >= 90% respuestas apropiadas |
| OE2 | Detección PHQ-9/GAD-7 con clasificación y derivación | Sprint 4 | Precisión >= 75% |
| OE3 | Panel de seguimiento + notificaciones | Sprint 5 | Dashboard <= 3 s, uptime >= 99.5% |

---

## 3. Usuarios objetivo

| Perfil | Descripción | Necesidad |
|--------|-------------|-----------|
| Estudiante universitario | 18-28 años, alta carga académica | Apoyo inmediato fuera de horario de oficina |
| Trabajador joven | 24-35 años, poco tiempo para terapia | Acompañamiento flexible y privado |

**Fuera de alcance inicial:** menores de edad sin consentimiento de tutor, crisis clínicas activas, diagnóstico formal.

---

## 4. Alcance, restricciones y supuestos

### 4.1 Incluye

- Registro, login, login con Google, recuperación de contraseña.
- Chatbot terapéutico por categorías (estrés, ansiedad, tristeza, relaciones, autoestima, general).
- Ejercicios guiados de respiración y mindfulness.
- Historial de sesiones, búsqueda, filtros y calificación.
- Cuestionarios PHQ-9 y GAD-7 con scoring determinístico.
- Resultados, recomendaciones y derivación automática.
- Panel de seguimiento con gráficas.
- Notificaciones push configurables.
- Seguridad: Auth, RLS, HTTPS, JWT.

### 4.2 No incluye

- Diagnóstico clínico, prescripción de medicamentos.
- Atención por psicólogos humanos en la plataforma.
- Integración con MINSA, EsSalud, SIS.
- Pagos o suscripciones.
- Versión web de escritorio.

### 4.3 Restricciones

- 16 semanas, 5 sprints de 2-3 semanas.
- Proyecto individual (Edwin asume todos los roles).
- Herramientas gratuitas o de bajo costo.
- **El scoring PHQ-9/GAD-7 es determinístico — no se delega al LLM.**

---

## 5. Organización del proyecto

| Rol | Responsable | Responsabilidad |
|-----|-------------|-----------------|
| Product Owner | Edwin W. Méndez | Priorizar backlog, validar alcance. |
| Scrum Master | Edwin W. Méndez | Gestionar impedimentos, métricas. |
| Developer | Edwin W. Méndez | Implementar app, servicios, datos. |
| QA | Edwin W. Méndez | Pruebas unitarias, integración, seguridad, carga. |
| UX/UI | Edwin W. Méndez | Design system, componentes, mockups. |

### Definition of Done (DoD)

Una HU se considera terminada si:
- Cumple criterios de aceptación.
- Valida errores en UI.
- Respeta el design system.
- Respeta RLS si accede a datos sensibles.
- No tiene textos en inglés visibles al usuario.
- No expone API keys en el cliente.

---

## 6. Requisitos funcionales y no funcionales

### 6.1 Requisitos funcionales

| ID | Nombre | Descripción |
|----|--------|-------------|
| RQ01 | Registro | Crear cuenta con correo y contraseña, confirmación por email. |
| RQ02 | Auth Google | Login federado OAuth 2.0 con JWT. |
| RQ03 | Recuperación de contraseña | Enlace temporal válido 24 horas. |
| RQ04 | Perfil | Editar datos de perfil y preferencias. |
| RQ05 | Chat chatbot | Chat con IA orientada a TCC. |
| RQ06 | Selección de apoyo | Elegir categoría antes del chat. |
| RQ07 | Ejercicios | Ejercicios de respiración/mindfulness con animación. |
| RQ08 | Historial | Sesiones previas con búsqueda y filtro por fecha. |
| RQ09 | Calificación | 1-5 estrellas + comentario opcional post-sesión. |
| RQ10 | Cuestionario | PHQ-9 y GAD-7 con scoring determinístico. |
| RQ11 | Resultados | Interpretación por nivel + >= 3 recomendaciones. |
| RQ12 | Derivación | Recursos profesionales ante riesgo elevado. |
| RQ13 | Panel | Gráficas de evolución emocional. |
| RQ14 | Notificaciones | Recordatorios push (FCM/APNs). |

### 6.2 Requisitos no funcionales

| ID | Nombre | Criterio |
|----|--------|---------|
| RQ15 | Disponibilidad 7x24 | >= 99.5%, RTO < 15 min. |
| RQ16 | Seguridad | HTTPS, JWT, RLS, cifrado, Ley 29733, OWASP Top 10. |
| RQ17 | Concurrencia | >= 500 usuarios concurrentes, 95% <= 3 s. |
| RQ18 | Rendimiento chatbot | Respuesta < 3 s con fallback automático. |
| RQ19 | Usabilidad | SUS >= 70 con 10 usuarios reales. |

---

## 7. Épicas, historias de usuario y backlog

### 7.1 Épicas

| Épica | Historia épica | Est. |
|-------|----------------|------|
| E01 - Gestión de Acceso y Perfil | Como usuario, quiero registrarme, autenticarme y configurar mi perfil de forma segura. | 22 SP |
| E02 - Chatbot Terapéutico | Como usuario, quiero conversar con un chatbot TCC 24/7. | 34 SP |
| E03 - Detección Temprana | Como usuario, quiero completar PHQ-9/GAD-7 y ser derivado si es necesario. | 21 SP |
| E04 - Seguimiento Emocional | Como usuario, quiero ver gráficas y recibir recordatorios. | 13 SP |

**Total: 90 SP.** Si el tiempo aprieta, se protege el PMV.

### 7.2 Historias de usuario

| HU | Historia | Épica | Sprint | Est. | PMV |
|----|----------|-------|--------|------|-----|
| HU01 | Registrarme con correo y contraseña para acceder de forma segura. | E01 | 1 | 5 | Alta |
| HU02 | Iniciar sesión con Google para acceder rápido. | E01 | 1 | 3 | Alta |
| HU03 | Recuperar contraseña por correo. | E01 | 1 | 3 | Media |
| HU04 | Configurar mi perfil para personalizar la experiencia. | E01 | 2 | 5 | Media |
| HU05 | Iniciar una sesión de chat con el chatbot terapéutico. | E02 | 2 | 13 | Alta |
| HU06 | Seleccionar el tipo de apoyo antes del chat. | E02 | 2 | 8 | Alta |
| HU15 | Que la app esté disponible 24/7. [RNF] | E02 | 2 | 5 | Alta |
| HU07 | Ejercicios guiados de respiración y mindfulness. | E02 | 3 | 8 | Media |
| HU08 | Acceder al historial de mis conversaciones. | E02 | 3 | 5 | Media |
| HU09 | Calificar cada sesión de chat. | E02 | 3 | 3 | Media |
| HU16 | Que mis datos de salud estén cifrados conforme a Ley 29733. [RNF] | E02 | 3 | 8 | Alta |
| HU10 | Completar un cuestionario de detección. | E03 | 4 | 8 | Alta |
| HU11 | Ver resultados con recomendaciones. | E03 | 4 | 5 | Alta |
| HU12 | Ser derivado automáticamente a recursos profesionales. | E03 | 4 | 8 | Alta |
| HU17 | Soportar >= 500 usuarios concurrentes. [RNF] | E03 | 4 | 8 | Alta |
| HU13 | Panel de seguimiento con gráficas de progreso. | E04 | 5 | 8 | Media |
| HU14 | Recibir notificaciones y recordatorios personalizados. | E04 | 5 | 5 | Media |

### 7.3 Tareas técnicas por HU

| HU | Tareas principales |
|----|--------------------|
| HU01 | Pantalla registro; validaciones con react-hook-form + zod; Supabase Auth signUp; confirmación email. |
| HU02 | OAuth Google; deep link callback; vinculación de perfil; sesión persistida en AsyncStorage. |
| HU03 | Formulario recuperación; resetPasswordForEmail; validación token; feedback UX. |
| HU04 | Pantalla perfil funcional; edición con react-hook-form; persistencia en tabla PERFILES; RLS. |
| HU05 | UI chat conectada a Edge Function `chat`; historial de mensajes en MENSAJES; indicador de escritura. |
| HU06 | Pantalla categorías; pasar categoría al chat; prompt adaptado por categoría en Edge Function. |
| HU15 | UptimeRobot; alertas; procedimiento de recuperación documentado. |
| HU07 | Técnicas 4-7-8, box breathing; animación con Reanimated; registro en ACTIVIDADES. |
| HU08 | Historial paginado desde SESIONES; búsqueda; filtro por fecha; tiempos <= 3 s. |
| HU09 | Modal de calificación; guardar en SESIONES; promedio mensual. |
| HU16 | HTTPS; JWT; RLS por tabla; pruebas OWASP; consentimiento en registro. |
| HU10 | Cuestionario funcional usando phq9.ts y gad7.ts; Likert 0-3; guardar en EVALUACIONES. |
| HU11 | Pantalla resultado con semáforo de riesgo; >= 3 recomendaciones; tiempo <= 2 s. |
| HU12 | Lógica de derivación usando requiereDerivar de phq9.ts/gad7.ts; guardar en DERIVACIONES. |
| HU17 | Índices PostgreSQL; paginación; prueba k6 500 usuarios. |
| HU13 | Dashboard con gráficas; filtros semana/mes/rango; empty state. |
| HU14 | Permisos push; CRUD recordatorios en NOTIFICACIONES; FCM/APNs. |

---

## 8. Criterios de aceptación detallados

### HU01

**Escenario 01 - Registro exitoso**
- Dado que soy usuario nuevo,
- Cuando ingreso [nombre, correo, contraseña >= 8 caracteres, confirmación] y presiono [Registrarme],
- Entonces el sistema crea la cuenta y muestra [Cuenta creada. Revisa tu correo para confirmar].

**Escenario 02 - Correo duplicado**
- Dado que el correo ya existe en la tabla [USUARIOS],
- Cuando presiono [Registrarme],
- Entonces el sistema muestra [El correo ya está registrado].

### HU02

**Escenario 01 - OAuth exitoso**
- Dado que estoy en [Iniciar sesión],
- Cuando selecciono [Continuar con Google] y autorizo,
- Entonces accedo en máximo 3 pasos y el sistema crea o vincula mi perfil.

**Escenario 02 - Autorización cancelada**
- Dado que cancelo la autorización de Google,
- Cuando regreso a la app,
- Entonces permanezco en [Iniciar sesión] sin sesión parcial.

### HU03

**Escenario 01 - Enlace enviado**
- Dado que olvidé mi contraseña,
- Cuando ingreso mi [correo] y presiono [Enviar enlace],
- Entonces recibo un enlace válido por [24 horas].

**Escenario 02 - Enlace expirado**
- Dado que el enlace tiene más de [24 horas],
- Cuando intento usarlo,
- Entonces el sistema muestra [El enlace expiró. Solicita uno nuevo].

### HU04

**Escenario 01 - Actualización exitosa**
- Dado que estoy autenticado en [Mi perfil],
- Cuando edito [nombre, edad, objetivos] y presiono [Guardar cambios],
- Entonces los cambios se guardan en la tabla [PERFILES] y se reflejan de inmediato.

**Escenario 02 - Campo obligatorio vacío**
- Dado que dejo [nombre] vacío,
- Cuando presiono [Guardar cambios],
- Entonces el sistema muestra [Este campo es obligatorio].

### HU05

**Escenario 01 - Mensaje respondido**
- Dado que tengo sesión activa en [Chat de apoyo],
- Cuando escribo un [mensaje] y presiono [Enviar],
- Entonces el chatbot responde en menos de 3 segundos y el intercambio se guarda en [MENSAJES].

**Escenario 02 - Proveedor primario falla**
- Dado que [Groq] no responde,
- Cuando envío un [mensaje],
- Entonces la Edge Function usa [Gemini] sin perder el historial.

### HU06

**Escenario 01 - Categoría seleccionada**
- Dado que voy a iniciar una sesión,
- Cuando selecciono [estrés, ansiedad, tristeza, relaciones o autoestima],
- Entonces el chatbot adapta tono y enfoque a esa categoría.

**Escenario 02 - Sin categoría**
- Dado que no selecciono categoría,
- Cuando inicio el chat,
- Entonces se usa [General] por defecto.

### HU10

**Escenario 01 - Scoring correcto**
- Dado que inicio el cuestionario [PHQ-9] en la pantalla [Cuestionario de bienestar],
- Cuando respondo las [9 preguntas] con escala [Nunca, Algunos días, Más de la mitad de los días, Casi todos los días] y presiono [Ver resultado],
- Entonces el sistema calcula el [nivel de riesgo] y guarda en [EVALUACIONES].

**Escenario 02 - Cuestionario incompleto**
- Dado que dejo preguntas sin responder,
- Cuando presiono [Ver resultado],
- Entonces el sistema muestra [Responde todas las preguntas para continuar].

### HU12

**Escenario 01 - Derivación automática**
- Dado que PHQ-9 >= 15, GAD-7 >= 15 o ítem 9 > 0,
- Cuando finalizo el cuestionario,
- Entonces el sistema muestra [Necesitas apoyo profesional] con [recursos: línea de crisis, CEM, hospital] y registra en [DERIVACIONES].

**Escenario 02 - Sin derivación**
- Dado que el puntaje no alcanza el umbral,
- Cuando finalizo el cuestionario,
- Entonces el sistema muestra [Tu resultado] con recomendaciones y no genera derivación.

---

## 9. Producto Mínimo Viable (PMV)

| Bloque | HU | Razón |
|--------|----|-------|
| Acceso seguro | HU01, HU02 | Sin cuenta segura no hay privacidad. |
| Chatbot | HU05, HU06 | Propuesta de valor principal. |
| Detección | HU10, HU11 | Medición objetiva del bienestar. |
| Derivación | HU12 | Control de riesgo y ética. |
| RNF transversales | HU15, HU16, HU17 | Disponibilidad, seguridad y rendimiento. |

**Fuera del PMV pero dentro del producto:** HU03, HU04, HU07, HU08, HU09, HU13, HU14.

---

## 10. Estrategia de pruebas y tests de aceptación

### 10.1 Tipos de prueba

| Tipo | HU | Herramientas |
|------|----|-------------|
| Unitarias | HU01, HU10, HU12 | Jest — validaciones, scoring, derivación. |
| Integración | HU02, HU05, HU12, HU16 | Jest + Supabase test client. |
| Funcionales | HU06, HU11, HU13 | RNTL + prueba manual. |
| Carga | HU05, HU17 | k6 — 500 usuarios concurrentes. |
| Disponibilidad | HU15 | UptimeRobot. |
| Seguridad | HU02, HU16 | OWASP ZAP + pruebas RLS. |

### 10.2 Cobertura mínima

| Módulo | Cobertura |
|--------|-----------|
| Autenticación | >= 70% |
| Scoring PHQ-9 / GAD-7 | >= 90% |
| Derivación | >= 90% |
| LLM wrapper | >= 70% |
| Políticas RLS | Tests obligatorios por tabla |

### 10.3 Tests de aceptación del PMV

#### AT-HU01

| Escenario | Input | Output |
|-----------|-------|--------|
| Registro exitoso | nombre=Edwin, correo=edwin@test.com, contraseña=Clave1234 | Mensaje [Cuenta creada. Revisa tu correo] + usuario en USUARIOS. |
| Correo duplicado | correo ya registrado | Mensaje [El correo ya está registrado]. |

#### AT-HU05

| Escenario | Input | Output |
|-----------|-------|--------|
| Mensaje normal | "Me siento muy estresado" | Respuesta TCC <= 3 s + mensajes en MENSAJES. |
| Groq falla | Groq no disponible | Gemini responde + historial intacto. |

#### AT-HU10

| Escenario | Input | Output |
|-----------|-------|--------|
| PHQ-9 completo | 9 respuestas, total = 12 | Nivel Moderado + registro en EVALUACIONES. |
| Incompleto | 8 de 9 respondidas | Mensaje [Responde todas las preguntas para continuar]. |

#### AT-HU12

| Escenario | Input | Output |
|-----------|-------|--------|
| Riesgo alto | PHQ-9 = 18 | Pantalla [Necesitas apoyo profesional] + recursos + DERIVACIONES. |
| Riesgo leve | PHQ-9 = 7 | Pantalla [Tu resultado] + recomendaciones + sin derivación. |
| Ítem 9 positivo | total bajo pero ítem 9 > 0 | Recursos de crisis + derivación preventiva. |

---

## 11. Arquitectura técnica

### 11.1 Diagrama lógico

```text
┌─────────────────────────────────────────────────────────────┐
│ CAPA PRESENTACIÓN - React Native + Expo SDK 56               │
│ Pantallas · NativeTabs · Componentes · Estado local          │
├─────────────────────────────────────────────────────────────┤
│ CAPA SERVICIOS (src/services/)                               │
│ supabase.ts · llm.ts · notifications.ts                     │
│ utils: phq9.ts · gad7.ts · validators.ts                    │
├─────────────────────────────────────────────────────────────┤
│ CAPA BACKEND - Supabase                                      │
│ Auth (JWT/OAuth) · PostgreSQL + RLS · Edge Functions         │
├─────────────────────────────────────────────────────────────┤
│ SERVICIOS EXTERNOS                                           │
│ Groq (LLM primario) · Gemini (respaldo) · Expo Push · Uptime│
└─────────────────────────────────────────────────────────────┘
```

### 11.2 Decisiones y tradeoffs

| Decisión | Por qué | Tradeoff |
|----------|---------|----------|
| Supabase BaaS | Auth, RLS, Postgres listos. Proyecto individual. | Menos control de infraestructura. |
| Edge Function para LLM | Protege API keys. Fallback centralizado. | Latencia de red adicional. |
| Scoring local determinístico | Testeable, auditable, reproducible. | Menos "inteligente" que el LLM. |
| SDK 56 | Proyecto creado con SDK 56, NativeTabs nativo disponible. | Requiere development build (no Expo Go en todos los dispositivos). |
| NativeTabs (SDK 56) | Tab bar nativo de iOS/Android sin dependencias extra. | API unstable en SDK 56, puede cambiar en SDK 57+. |
| RLS por tabla | Seguridad real en la base de datos. | Pruebas específicas por tabla requeridas. |

### 11.3 Nota sobre Expo Go y SDK 56

El proyecto usa SDK 56. Expo Go en dispositivo físico puede o no soportar SDK 56 dependiendo de la versión instalada. Opciones para probar:

- **Simulador/Emulador:** `npx expo start --ios` o `--android` — funciona sin limitaciones.
- **Development Build:** compilar con EAS Build → APK instalable en el teléfono.
- **Expo Go:** intentar escanear el QR. Si falla, usar una de las opciones anteriores.

### 11.4 Variables de entorno

El archivo `.env.example` está en la raíz del proyecto. Pasos:

1. Copiar: `cp .env.example .env.local`
2. Completar los valores desde el dashboard de Supabase y las consolas de Groq/Gemini.
3. `.env.local` ya está en `.gitignore` — nunca se commitea.

```env
EXPO_PUBLIC_SUPABASE_URL=         # Dashboard Supabase → Settings → API
EXPO_PUBLIC_SUPABASE_ANON_KEY=    # Dashboard Supabase → Settings → API
SUPABASE_SERVICE_ROLE_KEY=        # Solo para scripts locales, no en la app
GROQ_API_KEY=                     # console.groq.com
GEMINI_API_KEY=                   # aistudio.google.com
```

### 11.5 Edge Function `chat` — contrato

**Request**
```json
{ "sessionId": "uuid", "category": "estres|ansiedad|...", "message": "texto", "lastMessages": [] }
```

**Response**
```json
{ "provider": "groq|gemini|fallback", "reply": "texto", "latencyMs": 1200, "safetyFlag": false }
```

Reglas: timeout Groq 3 s → fallback Gemini → si ambos fallan, mensaje UX controlado. Si detecta lenguaje de crisis → mensaje de protocolo + `safetyFlag: true`.

---

## 12. Modelo de datos

PostgreSQL administrado por Supabase. 8 entidades en español.

### 12.1 Entidades

| Entidad | Campos clave |
|---------|-------------|
| `USUARIOS` | `id_usuario`, `correo`, `fecha_registro`, `auth_uid` |
| `PERFILES` | `id_perfil`, `id_usuario`, `nombre`, `edad`, `objetivos`, `url_avatar`, `preferencias`, `estado_hoy` |
| `SESIONES` | `id_sesion`, `id_usuario`, `categoria`, `fecha_inicio`, `duracion`, `calificacion`, `comentario` |
| `MENSAJES` | `id_mensaje`, `id_sesion`, `emisor`, `contenido`, `fecha`, `safety_flag` |
| `EVALUACIONES` | `id_evaluacion`, `id_usuario`, `tipo`, `puntuacion`, `nivel_riesgo`, `requiere_derivacion`, `fecha` |
| `ACTIVIDADES` | `id_actividad`, `id_usuario`, `tipo`, `completada`, `fecha` |
| `DERIVACIONES` | `id_derivacion`, `id_usuario`, `id_evaluacion`, `recurso`, `motivo`, `estado`, `fecha` |
| `NOTIFICACIONES` | `id_notificacion`, `id_usuario`, `mensaje`, `hora_programada`, `frecuencia`, `activa` |

> `USUARIOS` no almacena `hash_contrasena`. La contraseña la gestiona Supabase Auth. La tabla guarda `auth_uid`.

### 12.2 Clasificación de riesgo PHQ-9

| Puntaje | Nivel | Acción |
|---------|-------|--------|
| 0-4 | Mínimo | Recomendaciones de mantenimiento. |
| 5-9 | Leve | Recomendaciones + seguimiento. |
| 10-14 | Moderado | Recomendaciones + sugerir profesional. |
| 15-19 | Alto | Derivación preventiva. |
| 20-27 | Severo | Derivación prioritaria. |

**Regla adicional:** PHQ-9 ítem 9 > 0 → derivar aunque el total sea bajo.

### 12.3 Clasificación GAD-7

| Puntaje | Nivel | Acción |
|---------|-------|--------|
| 0-4 | Mínimo | Mantenimiento. |
| 5-9 | Leve | Seguimiento. |
| 10-14 | Moderado | Sugerir profesional. |
| >= 15 | Severo | Derivación automática. |

---

## 13. Design System

Implementado en `src/constants/theme.ts`. **Crear pantallas antes que tokens es deuda visual — no hacerlo.**

### 13.1 Colores (brandColors)

```ts
brandDark: '#15323B'   // fondo oscuro del hero
primary:   '#0F6E78'   // teal — botones primarios
accent:    '#2FB6A8'   // acento activo
navy:      '#1F4E79'   // azul institucional
```

### 13.2 Reglas UX

- Todo texto visible al usuario en **español**.
- Área táctil mínima: 44×44 px.
- Botón primario: alto mínimo 48 px, fondo `primary`, texto blanco.
- Error inline bajo campos, no solo alertas globales.
- En crisis/riesgo: lenguaje claro, no alarmista, recursos accionables.
- Dark mode: las pantallas deben funcionar en modo oscuro (Colors.dark ya definido).

---

## 14. Librería de componentes

Carpeta: `src/components/`

| Componente | Ubicación | Usado en |
|------------|-----------|----------|
| `Button` | `ui/button.tsx` | Todas |
| `Card` | `ui/card.tsx` | Inicio, resultados |
| `QuickActionCard` | `ui/quick-action-card.tsx` | Inicio |
| `ScreenContainer` | `ui/screen-container.tsx` | Todas |
| `StatusChip` | `ui/status-chip.tsx` | Chat, inicio |
| `AppTabs` | `app-tabs.tsx` | Navegación global |
| `MindCareLogo` | `mindcare-logo.tsx` | Header, chat |
| `ThemedText` | `themed-text.tsx` | Todas |
| `ThemedView` | `themed-view.tsx` | Todas |

**Pendiente de crear:**
- `TextField` — campos de formulario con validación
- `MoodSelector` — 5 estados de ánimo seleccionables
- `ChatBubble` — burbuja de mensaje (usuario / bot)
- `TypingIndicator` — indicador de escritura del bot
- `ProgressBar` — barra de progreso del cuestionario
- `LikertOption` — opción del cuestionario Likert
- `RiskLevelCard` — semáforo de nivel de riesgo
- `ResourceItem` — recurso de derivación profesional
- `EmptyState` — estado vacío (historial, panel sin datos)

---

## 15. Pantallas, navegación y flujo principal

### 15.1 Pantallas (14)

| Nro | Pantalla | HU | Ruta | Estado |
|-----|----------|----|------|--------|
| IU-01 | Crear cuenta | HU01 | `(auth)/register.tsx` | Pendiente |
| IU-02 | Iniciar sesión | HU02 | `(auth)/login.tsx` | Pendiente |
| IU-03 | Recuperar contraseña | HU03 | `(auth)/forgot-password.tsx` | Pendiente |
| IU-04 | Mi perfil | HU04 | `(tabs)/perfil.tsx` | UI base lista |
| IU-05 | Chat de apoyo | HU05 | `chat.tsx` / `chat/[sesion].tsx` | UI base lista |
| IU-06 | Elegir categoría | HU06 | `(tabs)/chat.tsx` | UI base lista |
| IU-07 | Ejercicios guiados | HU07 | `ejercicios.tsx` | Pendiente |
| IU-08 | Historial | HU08 | `historial.tsx` | Pendiente |
| IU-09 | Califica tu sesión | HU09 | Modal | Pendiente |
| IU-10 | Cuestionario | HU10 | `(tabs)/deteccion.tsx` | UI base lista |
| IU-11 | Tu resultado | HU11 | `cuestionario/resultado.tsx` | Pendiente |
| IU-12 | Necesitas apoyo profesional | HU12 | `cuestionario/derivacion.tsx` | Pendiente |
| IU-13 | Mi progreso | HU13 | `progreso.tsx` | Pendiente |
| IU-14 | Recordatorios | HU14 | `recordatorios.tsx` | Pendiente |

### 15.2 Flujo principal del PMV

```text
Crear cuenta / Iniciar sesión
        ↓
Inicio (hub — mood selector + accesos rápidos)
        ↓
Elegir categoría → Chat de apoyo
        ↓
Cuestionario PHQ-9 / GAD-7
        ↓
Tu resultado (semáforo + recomendaciones)
        ↓
[si riesgo] Necesitas apoyo profesional
        ↓
Mi progreso / Recordatorios
```

---

## 16. Integraciones

### 16.1 Supabase

- Auth: correo/contraseña + Google OAuth.
- PostgreSQL + RLS: cada tabla con policy `auth.uid() = id_usuario`.
- Edge Functions: proxy LLM en `supabase/functions/chat/`.

### 16.2 LLM (via Edge Function)

- `src/services/llm.ts` → llama a Supabase Edge Function.
- Edge Function → Groq primario (3 s timeout) → Gemini fallback.
- Detección de crisis → protocolo de recursos.

### 16.3 Notificaciones

- `expo-notifications` instalado.
- Permisos solicitados con explicación clara al usuario.
- Recordatorios en tabla NOTIFICACIONES.

---

## 17. Métricas del proyecto y de rendimiento

### 17.1 Métricas ágiles

| Métrica | Fórmula | Umbral verde |
|---------|---------|-------------|
| Velocidad del sprint | Suma SP completados y aceptados | Variación <= ±10% |
| Cobertura crítica | Líneas cubiertas / líneas totales × 100 | >= 80% |

### 17.2 Métricas de rendimiento

| Métrica | Fórmula | Umbral verde | Herramienta |
|---------|---------|-------------|-------------|
| Tiempo de respuesta promedio | Σ tiempos / N | <= 3 s en 95% | Logs Supabase |
| Disponibilidad | Tiempo operativo / total × 100 | >= 99.5% | UptimeRobot |
| Latencia chatbot | Envío → respuesta completa | < 3 s | Logs LLM |
| Tasa de error | Fallidas / totales × 100 | < 1% | Logs Supabase |

---

## 18. Estructura de carpetas del proyecto

```text
movil/                            ← raíz del proyecto Expo
├── app/                          ← Expo Router — ESTÁ VACÍO (usa src/app/)
├── src/
│   ├── app/                      ← Rutas Expo Router
│   │   ├── _layout.tsx           ✅ layout raíz con ThemeProvider y AppTabs
│   │   ├── index.tsx             ✅ Pantalla Inicio (hub)
│   │   ├── chat.tsx              ✅ Elegir categoría (IU-06)
│   │   ├── deteccion.tsx         ✅ Cuestionario UI base (IU-10)
│   │   ├── perfil.tsx            ✅ Perfil UI base (IU-04)
│   │   ├── (auth)/               🔲 PENDIENTE
│   │   │   ├── login.tsx         🔲 IU-02
│   │   │   ├── register.tsx      🔲 IU-01
│   │   │   └── forgot-password.tsx 🔲 IU-03
│   │   ├── chat/
│   │   │   └── [sesion].tsx      🔲 IU-05 conversación funcional
│   │   ├── cuestionario/
│   │   │   ├── resultado.tsx     🔲 IU-11
│   │   │   └── derivacion.tsx    🔲 IU-12
│   │   ├── ejercicios.tsx        🔲 IU-07
│   │   ├── historial.tsx         🔲 IU-08
│   │   ├── progreso.tsx          🔲 IU-13
│   │   └── recordatorios.tsx     🔲 IU-14
│   ├── components/
│   │   ├── ui/                   ✅ Button, Card, QuickActionCard, ScreenContainer, StatusChip
│   │   ├── app-tabs.tsx          ✅ NativeTabs — 4 tabs nativos
│   │   ├── mindcare-logo.tsx     ✅
│   │   ├── themed-text.tsx       ✅
│   │   └── themed-view.tsx       ✅
│   ├── constants/
│   │   └── theme.ts              ✅ Design system completo con dark mode
│   ├── services/
│   │   ├── supabase.ts           ✅ Cliente + tipos de las 8 entidades
│   │   └── llm.ts                ✅ Capa de abstracción LLM
│   ├── hooks/
│   │   ├── use-color-scheme.ts   ✅
│   │   └── use-theme.ts          ✅
│   ├── utils/
│   │   ├── phq9.ts               ✅ Scoring PHQ-9 determinístico
│   │   └── gad7.ts               ✅ Scoring GAD-7 determinístico
│   └── types/
├── supabase/
│   ├── migrations/               🔲 Pendiente crear tablas + RLS
│   └── functions/
│       └── chat/
│           └── index.ts          ✅ Edge Function Groq/Gemini con protocolo de crisis
├── .env.example                  ✅ Plantilla de variables de entorno
├── .env.local                    🔒 NO commitear — en .gitignore
├── app.json
├── tsconfig.json
└── package.json
```

---

## 19. Configuración del entorno (próximos pasos)

### 19.1 Crear proyecto en Supabase

1. Ir a supabase.com → New Project.
2. Guardar `Project URL` y `anon key` → pegar en `.env.local`.
3. Ir a SQL Editor → crear las tablas (ver sección 12.1).
4. Configurar políticas RLS en cada tabla.

### 19.2 Configurar variables de entorno

```bash
cp .env.local.example .env.local   # o cp .env.example .env.local
# Editar .env.local con los valores reales
```

### 19.3 Inicializar Supabase CLI (para Edge Functions)

```bash
# Desde la raíz de movil/
npx supabase login
npx supabase link --project-ref <tu-project-ref>
npx supabase functions deploy chat
```

### 19.4 Arrancar el proyecto

```bash
cd movil
npx expo start
```

- Simulador iOS: presionar `i`
- Emulador Android: presionar `a`
- Expo Go: escanear QR (si la versión de Expo Go soporta SDK 56)

---

## 20. Roadmap por sprints

| Sprint | Semanas | HU | Entregable clave |
|--------|---------|----|-----------------|
| Sprint 1 | 1-3 | HU01, HU02, HU03 | Auth completo — registro, login, recuperación |
| Sprint 2 | 4-6 | HU04, HU05, HU06, HU15 | Chat funcional conectado al LLM |
| Sprint 3 | 7-9 | HU07, HU08, HU09, HU16 | Ejercicios, historial, calificación, seguridad |
| Sprint 4 | 10-12 | HU10, HU11, HU12, HU17 | Cuestionario + derivación (PMV completo) |
| Sprint 5 | 13-16 | HU13, HU14 | Panel de progreso + recordatorios |

**Orden de implementación dentro de cada sprint:** design system / componentes → servicio Supabase → lógica → UI → pruebas.

---

## 21. Seguridad, privacidad y protocolo de cuidado

### 21.1 Controles técnicos

| Riesgo | Control |
|--------|---------|
| Acceso a datos de otro usuario | RLS por tabla con `auth.uid()` |
| Exposición de API keys | Edge Functions (server-side) |
| Tráfico interceptado | HTTPS/TLS |
| Prompt injection / abuso LLM | System prompt restrictivo + sanitización |
| Respuesta médica indebida | Guardrails en Edge Function: no diagnosticar, no medicar |

### 21.2 Protocolo de crisis

Activar cuando: PHQ-9 >= 15, GAD-7 >= 15, PHQ-9 ítem 9 > 0, o lenguaje de crisis en chat.

La app debe:
1. Interrumpir flujo normal.
2. Mostrar mensaje empático y directo.
3. Mostrar recursos: línea de crisis, CEM, hospital cercano.
4. Registrar en `DERIVACIONES`.
5. No prometer disponibilidad humana de la plataforma.

Texto base:
> "Siento que estás pasando por esto. MindCare no reemplaza ayuda profesional, pero no tenés que manejarlo solo/a. En Perú podés llamar a la línea del MINSA: 113. Si estás en peligro inmediato, llamá a emergencias."

---

## 22. Matriz de trazabilidad

| Req | HU | IU | Prueba principal |
|-----|----|----|-----------------|
| RQ01 | HU01 | IU-01 | AT-HU01 + unit/integration |
| RQ02 | HU02 | IU-02 | OAuth + security |
| RQ03 | HU03 | IU-03 | Integration |
| RQ04 | HU04 | IU-04 | Functional + RLS |
| RQ05 | HU05 | IU-05 | AT-HU05 + integration/carga |
| RQ06 | HU06 | IU-06 | Functional |
| RQ07 | HU07 | IU-07 | Functional |
| RQ08 | HU08 | IU-08 | Integration/performance |
| RQ09 | HU09 | IU-09 | Functional |
| RQ10 | HU10 | IU-10 | AT-HU10 + unit |
| RQ11 | HU11 | IU-11 | Functional |
| RQ12 | HU12 | IU-12 | AT-HU12 + integration |
| RQ13 | HU13 | IU-13 | Functional/performance |
| RQ14 | HU14 | IU-14 | Integration notifications |
| RQ15 | HU15 | Todas | UptimeRobot |
| RQ16 | HU16 | Todas con datos | OWASP/RLS/security |
| RQ17 | HU17 | Críticas | k6 |
| RQ18 | HU05 | IU-05 | k6/logs LLM |
| RQ19 | Todas | Todas | SUS |

---

## 23. Checklist de prototipo y exposición

### 23.1 Prototipo (antes del PA3)

- [ ] Registro e inicio de sesión funcionan.
- [ ] Chat responde sin exponer API keys.
- [ ] Cuestionario calcula puntajes correctamente.
- [ ] Resultado muestra nivel y recomendaciones.
- [ ] Derivación aparece ante riesgo elevado (incluyendo ítem 9 > 0).
- [ ] No hay textos en inglés visibles.
- [ ] Se adjunta enlace de acceso o capturas del flujo principal.

### 23.2 Video (máximo 10 minutos)

1. Presentación a cámara con nombre y NRC.
2. Problema y solución.
3. Recorrido del PMV.
4. Interfaces por HU principales.
5. Tests de aceptación HU01, HU05, HU10, HU12.
6. Métricas de rendimiento.
7. Cierre: límites éticos — no diagnóstico, derivación.

---

## 24. Decisiones abiertas y riesgos

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| LLM responde de forma insegura | Alto | Guardrails, protocolo de crisis en Edge Function. |
| Tiempo insuficiente para 90 SP | Alto | Proteger PMV; cortar extras. |
| RLS mal configurado | Crítico | Tests de acceso cruzado por tabla. |
| NativeTabs (API unstable) cambia en SDK 57 | Medio | Monitorear changelog de Expo. |
| Expo Go no soporta SDK 56 | Medio | Usar simulador/emulador o EAS Build. |
| Derivación con recursos desactualizados | Alto | Definir lista curada de recursos peruanos antes de Sprint 4. |

---

## 25. Referencias verificadas

- Expo SDK 56: https://expo.dev/changelog/sdk-56
- Expo - crear proyecto: https://docs.expo.dev/get-started/create-a-project/
- Supabase Edge Functions: https://supabase.com/docs/guides/functions
- Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security
- PHQ Screeners: https://www.phqscreeners.com/
- PHQ-9 validación: https://pmc.ncbi.nlm.nih.gov/articles/PMC1495268/
- GAD-7 scoring: https://adaa.org/sites/default/files/2026-01/GAD-7_Anxiety-updated_0.pdf
- Ley N° 29733: https://www.gob.pe/institucion/congreso-de-la-republica/normas-legales/243470-29733

---

*Fin del PRD - MindCare v1.3*
