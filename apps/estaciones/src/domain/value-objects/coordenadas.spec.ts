import { Coordenadas } from './coordenadas';
import { LatitudInvalidaError, LongitudInvalidaError } from '../errores';

describe('Coordenadas', () => {
  it('acepta coordenadas dentro de rango', () => {
    const r = Coordenadas.crear(37.99, -1.13);

    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.lat).toBe(37.99);
      expect(r.value.lon).toBe(-1.13);
    }
  });

  it('propaga el error de la latitud', () => {
    const r = Coordenadas.crear(100, 0);

    expect(!r.ok && r.error).toBeInstanceOf(LatitudInvalidaError);
  });

  it('propaga el error de la longitud', () => {
    const r = Coordenadas.crear(0, 200);

    expect(!r.ok && r.error).toBeInstanceOf(LongitudInvalidaError);
  });

  it('dos coordenadas con los mismos valores son iguales (igualdad estructural)', () => {
    const a = Coordenadas.crear(10, 20);
    const b = Coordenadas.crear(10, 20);

    expect(a.ok && b.ok && a.value.equals(b.value)).toBe(true);
  });

  it('dos coordenadas con distinta longitud no son iguales', () => {
    const a = Coordenadas.crear(10, 20);
    const b = Coordenadas.crear(10, 21);

    expect(a.ok && b.ok && a.value.equals(b.value)).toBe(false);
  });

  it.each([undefined, null])('no es igual a %s', (otras) => {
    const a = Coordenadas.crear(10, 20);

    expect(a.ok && a.value.equals(otras as unknown as Coordenadas)).toBe(false);
  });
});
