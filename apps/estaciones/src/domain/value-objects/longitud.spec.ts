import { Longitud } from './longitud';
import { LongitudInvalidaError } from '../errores';

describe('Longitud', () => {
  it.each([-180, 0, 180])('acepta %d', (valor) => {
    const r = Longitud.crear(valor);

    expect(r.ok && r.value.valor).toBe(valor);
  });

  it.each([-180.0001, 180.0001, Number.NaN, Number.NEGATIVE_INFINITY])(
    'rechaza %d',
    (valor) => {
      const r = Longitud.crear(valor);

      expect(!r.ok && r.error).toBeInstanceOf(LongitudInvalidaError);
    },
  );
});
