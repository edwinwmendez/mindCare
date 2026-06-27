// src/utils/gad7.ts
// Scoring determinístico del GAD-7.
// NO se delega al LLM — es calculable, testeable y auditable.

import type { NivelRiesgo } from './phq9';
export type { NivelRiesgo };

export type ResultadoGAD7 = {
  puntuacion: number;
  nivel: NivelRiesgo;
  requiereDerivar: boolean;
};

/** Preguntas del GAD-7 en español. Respuestas: 0=Nunca, 1=Algunos días, 2=Más de la mitad, 3=Casi todos los días. */
export const PREGUNTAS_GAD7 = [
  'Sentirse nervioso/a, ansioso/a o al límite',
  'No poder dejar de preocuparse o no poder controlar la preocupación',
  'Preocuparse demasiado por diferentes cosas',
  'Dificultad para relajarse',
  'Estar tan inquieto/a que es difícil quedarse quieto/a',
  'Molestarse o irritarse fácilmente',
  'Sentir miedo como si algo horrible fuera a pasar',
] as const;

/**
 * Calcula el resultado del GAD-7 a partir de las respuestas del usuario.
 * @param respuestas Array de 7 valores (0-3), uno por pregunta.
 */
export function calcularGAD7(respuestas: number[]): ResultadoGAD7 {
  if (respuestas.length !== 7) {
    throw new Error(`GAD-7 requiere exactamente 7 respuestas, se recibieron ${respuestas.length}.`);
  }

  const puntuacion = respuestas.reduce((acc, val) => acc + val, 0);

  let nivel: NivelRiesgo;
  if (puntuacion <= 4) nivel = 'Mínimo';
  else if (puntuacion <= 9) nivel = 'Leve';
  else if (puntuacion <= 14) nivel = 'Moderado';
  else nivel = 'Severo';

  // GAD-7 >= 15 activa derivación automática.
  const requiereDerivar = puntuacion >= 15;

  return { puntuacion, nivel, requiereDerivar };
}
