// src/services/persistencia.ts
// Dispara (ejecuta) una operación de Supabase fire-and-forget.
//
// GOTCHA IMPORTANTE: los query builders de Supabase son "lazy/thenable": la petición
// HTTP solo se envía cuando se hace `await` o `.then()`. Si se usa `void builder`, el
// builder se descarta SIN ejecutarse y la operación NUNCA llega a la BD. Esta función
// ejecuta el builder y registra el error, sin bloquear la UI.

import type { PostgrestError } from '@supabase/supabase-js';

export function disparar(consulta: PromiseLike<{ error: PostgrestError | null }>): void {
  Promise.resolve(consulta).then(
    ({ error }) => {
      if (error) console.warn('[MindCare] Operación de BD falló:', error.message);
    },
    (err) => console.warn('[MindCare] Operación de BD falló:', err),
  );
}
