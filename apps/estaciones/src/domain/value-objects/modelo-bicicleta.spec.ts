import { LONGITUD_MAXIMA_MODELO, ModeloBicicleta } from './modelo-bicicleta';
import {
  ModeloBicicletaDemasiadoLargoError,
  ModeloBicicletaVacioError,
} from '../errores';

describe('ModeloBicicleta', () => {
  it('quita los espacios de los extremos', () => {
    const r = ModeloBicicleta.crear('  Urbana 3  ');

    expect(r.ok && r.value.valor).toBe('Urbana 3');
  });

  it('acepta la longitud máxima', () => {
    expect(ModeloBicicleta.crear('a'.repeat(LONGITUD_MAXIMA_MODELO)).ok).toBe(
      true,
    );
  });

  it('rechaza un carácter más del máximo', () => {
    const r = ModeloBicicleta.crear('a'.repeat(LONGITUD_MAXIMA_MODELO + 1));

    expect(!r.ok && r.error).toEqual(
      new ModeloBicicletaDemasiadoLargoError(101, 100),
    );
  });

  it.each(['', '   ', undefined, null, 42])(
    'rechaza el modelo vacío o que no es texto (%s)',
    (valor) => {
      const r = ModeloBicicleta.crear(valor as unknown as string);

      expect(!r.ok && r.error).toBeInstanceOf(ModeloBicicletaVacioError);
    },
  );
});
