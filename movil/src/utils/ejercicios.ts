// src/utils/ejercicios.ts
// Definición de los ejercicios guiados de MindCare. Cada ejercicio se modela como
// una secuencia de fases con duración, repetidas N ciclos. El reproductor deriva
// todo (fase actual, ciclo, tiempo restante) a partir del tiempo transcurrido.

import { brandColors } from '@/constants/theme';

export type FaseEjercicio = { etiqueta: string; segundos: number };

export type Ejercicio = {
  id: string;
  nombre: string;
  descripcion: string;
  instruccion: string;
  icono: string;
  duracionMin: number;
  nivel: 'fácil' | 'medio';
  ciclos: number;
  fases: FaseEjercicio[];
  color: string;
};

export const EJERCICIOS: Ejercicio[] = [
  {
    id: '4-7-8',
    nombre: 'Respiración 4-7-8',
    descripcion: 'Inhala por 4 segundos, retén por 7 y exhala por 8.',
    instruccion: 'Inhala por la nariz, retén el aire y exhala lentamente por la boca.',
    icono: '🫁',
    duracionMin: 5,
    nivel: 'fácil',
    ciclos: 4,
    fases: [
      { etiqueta: 'Inhala', segundos: 4 },
      { etiqueta: 'Retén', segundos: 7 },
      { etiqueta: 'Exhala', segundos: 8 },
    ],
    color: brandColors.catGeneral,
  },
  {
    id: 'box',
    nombre: 'Box breathing',
    descripcion: 'Inhala, retén, exhala y retén en partes iguales.',
    instruccion: 'Mantén cada paso por 4 segundos, como dibujando un cuadrado.',
    icono: '🟦',
    duracionMin: 4,
    nivel: 'medio',
    ciclos: 4,
    fases: [
      { etiqueta: 'Inhala', segundos: 4 },
      { etiqueta: 'Retén', segundos: 4 },
      { etiqueta: 'Exhala', segundos: 4 },
      { etiqueta: 'Retén', segundos: 4 },
    ],
    color: brandColors.catAnsiedad,
  },
  {
    id: 'escaneo',
    nombre: 'Escaneo corporal',
    descripcion: 'Recorre tu cuerpo y libera la tensión acumulada.',
    instruccion: 'Lleva tu atención a cada parte del cuerpo y suelta la tensión.',
    icono: '🧘',
    duracionMin: 4,
    nivel: 'fácil',
    ciclos: 1,
    fases: [
      { etiqueta: 'Cabeza y rostro', segundos: 30 },
      { etiqueta: 'Cuello y hombros', segundos: 30 },
      { etiqueta: 'Brazos y manos', segundos: 30 },
      { etiqueta: 'Pecho', segundos: 30 },
      { etiqueta: 'Abdomen', segundos: 30 },
      { etiqueta: 'Piernas', segundos: 30 },
      { etiqueta: 'Pies', segundos: 30 },
      { etiqueta: 'Cuerpo completo', segundos: 30 },
    ],
    color: brandColors.catEstres,
  },
];

export function obtenerEjercicio(id?: string): Ejercicio | undefined {
  return EJERCICIOS.find((e) => e.id === id);
}
