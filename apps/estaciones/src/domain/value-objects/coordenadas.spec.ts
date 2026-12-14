import { Coordenadas } from './coordenadas';
import { CoordenadasInvalidasError } from '../errores';

describe('Coordenadas', () => {
  it('acepta coordenadas dentro de rango', () => {
    const r = Coordenadas.crear(37.99, -1.13);

    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.lat).toBe(37.99);
      expect(r.value.lon).toBe(-1.13);
    }
  });

  it.each([
    [90, 180],
    [-90, -180],
  ])('acepta los valores límite (%d, %d)', (lat, lon) => {
    expect(Coordenadas.crear(lat, lon).ok).toBe(true);
  });

  it.each([
    [90.0001, 0],
    [-90.0001, 0],
    [0, 180.0001],
    [0, -180.0001],
    [Number.NaN, 0],
    [0, Number.POSITIVE_INFINITY],
  ])('rechaza (%d, %d)', (lat, lon) => {
    const r = Coordenadas.crear(lat, lon);

    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBeInstanceOf(CoordenadasInvalidasError);
  });

  it('dos coordenadas con los mismos valores son iguales (igualdad estructural)', () => {
    const a = Coordenadas.crear(10, 20);
    const b = Coordenadas.crear(10, 20);

    expect(a.ok && b.ok && a.value.equals(b.value)).toBe(true);
  });
});
