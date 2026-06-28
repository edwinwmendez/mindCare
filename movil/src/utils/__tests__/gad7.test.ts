import { calcularGAD7 } from '../gad7';

describe('calcularGAD7', () => {
  it('todo 0 → Mínimo y no requiere derivación', () => {
    const r = calcularGAD7([0, 0, 0, 0, 0, 0, 0]);
    expect(r).toEqual({ puntuacion: 0, nivel: 'Mínimo', requiereDerivar: false });
  });

  it('clasifica los niveles según el puntaje total', () => {
    expect(calcularGAD7([1, 1, 1, 0, 0, 0, 0]).nivel).toBe('Mínimo'); // 3
    expect(calcularGAD7([2, 1, 1, 1, 0, 0, 0]).nivel).toBe('Leve'); // 5
    expect(calcularGAD7([2, 2, 2, 2, 2, 0, 0]).nivel).toBe('Moderado'); // 10
    expect(calcularGAD7([3, 3, 3, 3, 3, 0, 0]).nivel).toBe('Severo'); // 15
  });

  it('deriva cuando el puntaje es 15 o más', () => {
    expect(calcularGAD7([3, 3, 3, 3, 3, 0, 0]).requiereDerivar).toBe(true); // 15
    expect(calcularGAD7([2, 2, 2, 2, 2, 0, 0]).requiereDerivar).toBe(false); // 10
  });

  it('lanza error si no recibe exactamente 7 respuestas', () => {
    expect(() => calcularGAD7([0, 0])).toThrow();
  });
});
