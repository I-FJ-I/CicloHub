import { CodigoBicicleta, LONGITUD_MAXIMA_CODIGO } from './codigo-bicicleta';
import {
  CodigoBicicletaCaracteresInvalidosError,
  CodigoBicicletaDemasiadoLargoError,
  CodigoBicicletaVacioError,
} from '../errores';

describe('CodigoBicicleta', () => {
  it('quita los espacios de los extremos y pasa a mayúsculas', () => {
    const r = CodigoBicicleta.crear('  mu-001  ');

    expect(r.ok && r.value.valor).toBe('MU-001');
  });

  it('mu-001 y MU-001 son el mismo código', () => {
    const a = CodigoBicicleta.crear('mu-001');
    const b = CodigoBicicleta.crear('MU-001');

    expect(a.ok && b.ok && a.value.equals(b.value)).toBe(true);
  });

  it.each(['A', '7', 'a'.repeat(LONGITUD_MAXIMA_CODIGO)])(
    'acepta "%s" (longitudes mínima y máxima)',
    (valor) => {
      expect(CodigoBicicleta.crear(valor).ok).toBe(true);
    },
  );

  it('rechaza un carácter más del máximo', () => {
    const r = CodigoBicicleta.crear('a'.repeat(LONGITUD_MAXIMA_CODIGO + 1));

    expect(!r.ok && r.error).toEqual(
      new CodigoBicicletaDemasiadoLargoError(21, 20),
    );
  });

  it.each(['', '   ', undefined, null, 42])(
    'rechaza el código vacío o que no es texto (%s)',
    (valor) => {
      const r = CodigoBicicleta.crear(valor as unknown as string);

      expect(!r.ok && r.error).toBeInstanceOf(CodigoBicicletaVacioError);
    },
  );

  it.each(['MU 001', 'MU_001', 'Ñ-1', '#MU1', 'MU1#'])(
    'rechaza caracteres no admitidos (%s)',
    (valor) => {
      const r = CodigoBicicleta.crear(valor);

      expect(!r.ok && r.error).toEqual(
        new CodigoBicicletaCaracteresInvalidosError(valor),
      );
    },
  );
});
