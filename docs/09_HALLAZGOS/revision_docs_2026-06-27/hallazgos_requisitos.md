# Hallazgos - Requisitos

> **Archivos revisados:** 2 (`docs/PRD_MindCare.md` y PDF PA3)
> **Hallazgos:** 7 (2 críticos, 3 altos, 2 medios, 0 bajos)

| # | Archivo | Severidad | Hallazgo | Acción Requerida |
|---|---------|:---------:|----------|------------------|
| H-001 | `docs/PRD_MindCare.md` | CRÍTICO | El PRD decía estar alineado al 100% con PA3, pero no incluía los criterios de aceptación completos del Ítem 7 ni los tests de aceptación del Ítem 10. | Incorporar criterios Gherkin por HU y tests de aceptación del PMV. |
| H-002 | `docs/PRD_MindCare.md` | CRÍTICO | El PRD no distinguía claramente límites clínicos: MindCare no diagnostica, pero usa cuestionarios de salud mental y derivación. | Agregar reglas de seguridad clínica, disclaimers, derivación y manejo especial de riesgo/autolesión. |
| H-003 | `docs/PRD_MindCare.md` | ALTO | Los objetivos SMART estaban resumidos y perdían plazos, indicadores y condiciones de medición del PDF. | Restaurar plazos, indicadores y criterios de medición. |
| H-004 | `docs/PRD_MindCare.md` | ALTO | El público objetivo se amplió a “persona en autocuidado” sin aclarar que el PA3 prioriza jóvenes universitarios y trabajadores peruanos. | Separar usuarios primarios, secundarios y fuera de alcance inicial. |
| H-005 | `docs/PRD_MindCare.md` | ALTO | Faltaba PMV explícito y su relación con hipótesis de producto. | Crear sección PMV con HU y RNF transversales. |
| H-006 | `docs/PRD_MindCare.md` | MEDIO | No había matriz de trazabilidad RF/RNF -> HU -> interfaz -> prueba. | Agregar matriz para guiar desarrollo. |
| H-007 | `docs/PRD_MindCare.md` | MEDIO | Faltaban política de consentimiento, derechos ARCO, retención/borrado y minimización de datos. | Ampliar seguridad y privacidad. |
