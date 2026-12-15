import { Latitud } from './latitud';
import { LatitudInvalidaError } from '../errores';

describe('Latitud', () => {
  it.each([-90, 0, 90])('acepta %d', (valor) => {
    const r = Latitud.crear(valor);

    expect(r.ok && r.value.valor).toBe(valor);
  });

  it.each([-90.0001, 90.0001, Number.NaN, Number.POSITIVE_INFINITY])(
    'rechaza %d',
    (valor) => {
      const r = Latitud.crear(valor);

      expect(!r.ok && r.error).toBeInstanceOf(LatitudInvalidaError);
    },
  );
});
