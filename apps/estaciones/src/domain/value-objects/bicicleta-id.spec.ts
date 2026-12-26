import { BicicletaId } from './bicicleta-id';
import { BicicletaIdInvalidoError } from '../errores';

const UUID = '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d';

describe('BicicletaId', () => {
  it('acepta un UUID v4', () => {
    const r = BicicletaId.crear(UUID);

    expect(r.ok && r.value.valor).toBe(UUID);
  });

  it('normaliza a minúsculas', () => {
    const r = BicicletaId.crear(UUID.toUpperCase());

    expect(r.ok && r.value.valor).toBe(UUID);
  });

  it.each(['', 'abc', '123', '9b2e4c6a-1d3f-1a5b-8c7d-6e5f4a3b2c1d'])(
    'rechaza "%s" sin lanzar excepción',
    (valor) => {
      const r = BicicletaId.crear(valor);

      expect(!r.ok && r.error).toBeInstanceOf(BicicletaIdInvalidoError);
    },
  );

  it.each([`x${UUID}`, `${UUID}x`])(
    'rechaza un UUID con texto alrededor: "%s"',
    (valor) => {
      const r = BicicletaId.crear(valor);

      expect(!r.ok && r.error).toBeInstanceOf(BicicletaIdInvalidoError);
    },
  );

  it('rechaza un valor que no es string aunque contenga un UUID', () => {
    const r = BicicletaId.crear([UUID] as unknown as string);

    expect(!r.ok && r.error).toBeInstanceOf(BicicletaIdInvalidoError);
  });
});
