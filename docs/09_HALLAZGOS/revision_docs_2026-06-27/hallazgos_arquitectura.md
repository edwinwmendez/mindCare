# Hallazgos - Arquitectura

> **Archivos revisados:** 2
> **Hallazgos:** 9 (1 crítico, 4 altos, 4 medios, 0 bajos)

| # | Archivo | Severidad | Hallazgo | Acción Requerida |
|---|---------|:---------:|----------|------------------|
| H-014 | `docs/PRD_MindCare.md` | CRÍTICO | El PRD sugería Expo SDK 54 como recomendado en junio 2026, pero la verificación oficial muestra que Expo SDK 56 es el SDK estable actual. | Cambiar a SDK 56 como objetivo y dejar SDK 54 solo como fallback justificado. |
| H-015 | `docs/PRD_MindCare.md` | ALTO | Faltaba matriz de ambientes Desarrollo/QA/Producción del Ítem 5.3 del PDF. | Agregar ambientes, ramas y herramientas por ambiente. |
| H-016 | `docs/PRD_MindCare.md` | ALTO | El modelo `DERIVACIONES` no incluía `id_usuario`, aunque el PDF modela usuario -> derivaciones y esto facilita RLS/consultas. | Agregar `id_usuario` además de `id_evaluacion`. |
| H-017 | `docs/PRD_MindCare.md` | ALTO | Se mezclaba “cifrado AES-256” como si toda la responsabilidad fuera automática del BaaS. | Aclarar cifrado en tránsito, cifrado en reposo del proveedor y cifrado aplicativo opcional para campos sensibles. |
| H-018 | `docs/PRD_MindCare.md` | ALTO | No estaba documentada la estrategia ante fallo de LLM con timeout/fallback y formato estable de respuesta. | Especificar `llm.ts`/Edge Function, timeout, fallback y contrato. |
| H-019 | `docs/PRD_MindCare.md` | MEDIO | Faltaban decisiones arquitectónicas con alternativas y tradeoffs. | Agregar decisiones clave y tradeoffs. |
| H-020 | `docs/PRD_MindCare.md` | MEDIO | No se explicitaba que el scoring PHQ/GAD debe ser determinístico y nunca delegado al LLM. | Agregar regla de arquitectura. |
| H-021 | `docs/PRD_MindCare.md` | MEDIO | Faltaban variables de entorno mínimas para Supabase/LLM/Expo. | Agregar `.env` esperado sin secretos reales. |
| H-022 | `docs/PRD_MindCare.md` | MEDIO | El modelo original podía inducir a guardar `hash_contrasena` propio pese a usar Supabase Auth. | Aclarar que Supabase Auth gestiona credenciales y `USUARIOS` guarda `auth_uid`/metadatos. |
