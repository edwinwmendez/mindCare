# Hallazgos - Consistencia Cruzada

> **Verificaciones ejecutadas:** 10
> **Inconsistencias encontradas:** 7

## Datos Numéricos

| Dato | PDF PA3 | PRD original | ¿Coincide? | Corrección |
|------|:-------:|:------------:|:----------:|------------|
| Requisitos | 19 | 19 | ✅ | Mantener. |
| RF | 14 | 14 | ✅ | Mantener. |
| RNF | 5 | 5 | ✅ | Mantener. |
| Épicas | 4 | 4 | ✅ | Mantener. |
| Historias | 17 | 17 | ✅ | Mantener. |
| Entidades | 8 | 8 | ✅ | Ajustar campos/relaciones de DERIVACIONES. |
| Interfaces | 14 | 14 | ✅ | Mantener y ampliar detalles. |
| PMV | HU01, HU02, HU05, HU06, HU10, HU11, HU12, HU15, HU16, HU17 | Implícito/parcial | ❌ | Hacer explícito. |
| Tests de aceptación | HU01, HU05, HU10, HU12 | Mencionados, no detallados | ❌ | Agregar tests. |
| Expo SDK | PDF define Expo, sin versión | PRD original recomienda SDK 54 | ⚠️ | SDK 56 objetivo; SDK 54 fallback. |

## Inconsistencias de Nombres

| Término | PDF PA3 | PRD original | Corrección |
|---------|:-------:|:------------:|------------|
| Producto académico | PA3 / versión 2.0 | PRD v1.0 | PRD v1.1 auditado contra PA3 v2.0. |
| Usuario objetivo | jóvenes universitarios y trabajadores peruanos | incluye persona en autocuidado sin aclaración | Primarios vs secundarios. |
| Riesgo PHQ-9 >= 15 | severo operativo para derivación | severo | Aclarar severidad clínica vs regla operativa de derivación. |
| Ambiente QA | definido en PDF | ausente | Agregar matriz. |

## Links Rotos / Pendientes

| Archivo | Link o placeholder | Estado |
|---------|--------------------|--------|
| PDF PA3 | enlace de prototipo Expo/repositorio | PENDIENTE en PA3; en PRD queda como checklist. |
| PDF PA3 | enlace YouTube video | PENDIENTE en PA3; en PRD queda como checklist. |
| PRD original | referencias oficiales de escalas/Expo/Ley 29733 | Ausentes; agregadas como referencias verificadas. |
