import { LONGITUD_MAXIMA_NOMBRE, NombreEstacion } from './nombre-estacion';
import {
  NombreEstacionDemasiadoLargoError,
  NombreEstacionVacioError,
} from '../errores';

describe('NombreEstacion', () => {
  it('quita los espacios de los extremos', () => {
    const r = NombreEstacion.crear('  Plaza Circular  ');

    expect(r.ok && r.value.valor).toBe('Plaza Circular');
  });

  it('acepta la longitud máxima', () => {
    const r = NombreEstacion.crear('a'.repeat(LONGITUD_MAXIMA_NOMBRE));

    expect(r.ok).toBe(true);
  });

  it('no cuenta los espacios de los extremos para la longitud', () => {
    const r = NombreEstacion.crear(`  ${'a'.repeat(LONGITUD_MAXIMA_NOMBRE)}  `);

    expect(r.ok).toBe(true);
  });

  it.each(['', '   '])('rechaza el nombre vacío "%s"', (valor) => {
    const r = NombreEstacion.crear(valor);

    expect(!r.ok && r.error).toBeInstanceOf(NombreEstacionVacioError);
  });

  it('rechaza el nombre demasiado largo', () => {
    const r = NombreEstacion.crear('a'.repeat(LONGITUD_MAXIMA_NOMBRE + 1));

    expect(!r.ok && r.error).toBeInstanceOf(NombreEstacionDemasiadoLargoError);
  });

  it.each([undefined, null, 42])(
    'rechaza un valor que no es string (%s)',
    (valor) => {
      const r = NombreEstacion.crear(valor as unknown as string);

      expect(!r.ok && r.error).toBeInstanceOf(NombreEstacionVacioError);
    },
  );
});
