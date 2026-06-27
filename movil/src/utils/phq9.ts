// src/utils/phq9.ts
// Scoring determinístico del PHQ-9.
// NO se delega al LLM — es calculable, testeable y auditable.

export type NivelRiesgo = 'Mínimo' | 'Leve' | 'Moderado' | 'Alto' | 'Severo';

export type ResultadoPHQ9 = {
  puntuacion: number;
  nivel: NivelRiesgo;
  requiereDerivar: boolean;
  item9Positivo: boolean; // Ítem 9 > 0: señal de ideación, derivar aunque el total sea bajo.
};

/** Preguntas del PHQ-9 en español. Respuestas: 0=Nunca, 1=Algunos días, 2=Más de la mitad, 3=Casi todos los días. */
export const PREGUNTAS_PHQ9 = [
  'Poco interés o placer en hacer las cosas',
  'Sentirse decaído/a, deprimido/a o sin esperanzas',
  'Problemas para quedarse dormido/a, seguir durmiendo o dormir demasiado',
  'Sentirse cansado/a o con poca energía',
  'Poco apetito o comer en exceso',
  'Sentirse mal consigo mismo/a, o sentir que es un fracaso o que ha fallado a sí mismo/a o a su familia',
  'Dificultad para concentrarse en cosas como leer el periódico o ver televisión',
  'Moverse o hablar tan lentamente que los demás se han dado cuenta, o al contrario estar tan agitado/a que se ha movido mucho más de lo habitual',
  'Pensamientos de que estaría mejor muerto/a o de hacerse daño de alguna manera',
] as const;

export const OPCIONES_LIKERT = [
  { valor: 0, etiqueta: 'Nunca' },
  { valor: 1, etiqueta: 'Algunos días' },
  { valor: 2, etiqueta: 'Más de la mitad de los días' },
  { valor: 3, etiqueta: 'Casi todos los días' },
] as const;

/**
 * Calcula el resultado del PHQ-9 a partir de las respuestas del usuario.
 * @param respuestas Array de 9 valores (0-3), uno por pregunta.
 */
export function calcularPHQ9(respuestas: number[]): ResultadoPHQ9 {
  if (respuestas.length !== 9) {
    throw new Error(`PHQ-9 requiere exactamente 9 respuestas, se recibieron ${respuestas.length}.`);
  }

  const puntuacion = respuestas.reduce((acc, val) => acc + val, 0);
  const item9Positivo = respuestas[8] > 0;

  let nivel: NivelRiesgo;
  if (puntuacion <= 4) nivel = 'Mínimo';
  else if (puntuacion <= 9) nivel = 'Leve';
  else if (puntuacion <= 14) nivel = 'Moderado';
  else if (puntuacion <= 19) nivel = 'Alto';
  else nivel = 'Severo';

  // Derivar si puntaje >= 15 O si ítem 9 es positivo (señal de ideación).
  const requiereDerivar = puntuacion >= 15 || item9Positivo;

  return { puntuacion, nivel, requiereDerivar, item9Positivo };
}
