import { EstacionIdInvalidoError } from '../errores';
import { EstacionId } from './estacion-id';

const UUID = '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d';

describe('EstacionId', () => {
  it('acepta un UUID v4 y lo normaliza a minúsculas', () => {
    const r = EstacionId.crear(UUID.toUpperCase());

    expect(r.ok && r.value.valor).toBe(UUID);
  });

  it.each([
    ['vacío', ''],
    ['que no es un UUID', 'abc'],
    ['UUID de otra versión', '9b2e4c6a-1d3f-1a5b-8c7d-6e5f4a3b2c1d'],
  ])('rechaza un valor %s', (_caso, valor) => {
    const r = EstacionId.crear(valor);

    expect(!r.ok && r.error).toBeInstanceOf(EstacionIdInvalidoError);
  });
});
