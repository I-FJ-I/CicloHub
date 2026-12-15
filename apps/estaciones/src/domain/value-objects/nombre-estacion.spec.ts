import { LONGITUD_MAXIMA_NOMBRE, NombreEstacion } from './nombre-estacion';
import { NombreEstacionInvalidoError } from '../errores';

describe('NombreEstacion', () => {
  it('quita los espacios de los extremos', () => {
    const r = NombreEstacion.crear('  Plaza Circular  ');

    expect(r.ok && r.value.valor).toBe('Plaza Circular');
  });

  it('acepta la longitud máxima', () => {
    const r = NombreEstacion.crear('a'.repeat(LONGITUD_MAXIMA_NOMBRE));

    expect(r.ok).toBe(true);
  });

  it.each(['', '   ', 'a'.repeat(LONGITUD_MAXIMA_NOMBRE + 1)])(
    'rechaza "%s"',
    (valor) => {
      const r = NombreEstacion.crear(valor);

      expect(!r.ok && r.error).toBeInstanceOf(NombreEstacionInvalidoError);
    },
  );
});
