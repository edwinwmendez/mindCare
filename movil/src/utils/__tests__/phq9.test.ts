import { calcularPHQ9 } from '../phq9';

describe('calcularPHQ9', () => {
  it('todo 0 → Mínimo y no requiere derivación', () => {
    const r = calcularPHQ9([0, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(r).toEqual({ puntuacion: 0, nivel: 'Mínimo', requiereDerivar: false, item9Positivo: false });
  });

  it('clasifica los niveles según el puntaje total', () => {
    expect(calcularPHQ9([1, 1, 1, 0, 0, 0, 0, 0, 0]).nivel).toBe('Mínimo'); // 3
    expect(calcularPHQ9([2, 1, 1, 1, 0, 0, 0, 0, 0]).nivel).toBe('Leve'); // 5
    expect(calcularPHQ9([2, 2, 2, 2, 2, 0, 0, 0, 0]).nivel).toBe('Moderado'); // 10
    expect(calcularPHQ9([3, 3, 3, 3, 3, 0, 0, 0, 0]).nivel).toBe('Alto'); // 15
    expect(calcularPHQ9([3, 3, 3, 3, 3, 3, 3, 3, 3]).nivel).toBe('Severo'); // 27
  });

  it('deriva cuando el puntaje es 15 o más', () => {
    expect(calcularPHQ9([3, 3, 3, 3, 3, 0, 0, 0, 0]).requiereDerivar).toBe(true); // 15
    expect(calcularPHQ9([2, 2, 2, 2, 2, 0, 0, 0, 0]).requiereDerivar).toBe(false); // 10
  });

  it('deriva por ideación (ítem 9 > 0) aunque el total sea bajo', () => {
    const r = calcularPHQ9([0, 0, 0, 0, 0, 0, 0, 0, 1]); // total 1, nivel Mínimo
    expect(r.nivel).toBe('Mínimo');
    expect(r.item9Positivo).toBe(true);
    expect(r.requiereDerivar).toBe(true);
  });

  it('lanza error si no recibe exactamente 9 respuestas', () => {
    expect(() => calcularPHQ9([0, 0, 0])).toThrow();
  });
});
