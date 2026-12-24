import { GestorId } from './gestor-id';
import { GestorIdInvalidoError } from '../errores';

const UUID = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';

describe('GestorId', () => {
  it('acepta un UUID v4', () => {
    const r = GestorId.crear(UUID);

    expect(r.ok && r.value.valor).toBe(UUID);
  });

  it('normaliza a minúsculas', () => {
    const r = GestorId.crear(UUID.toUpperCase());

    expect(r.ok && r.value.valor).toBe(UUID);
  });

  it.each([
    '',
    'murcia',
    'g_murcia; DROP SCHEMA x',
    '3f1c2a4b-5d6e-1f70-8a9b-0c1d2e3f4a5b',
  ])('rechaza "%s"', (valor) => {
    const r = GestorId.crear(valor);

    expect(!r.ok && r.error).toBeInstanceOf(GestorIdInvalidoError);
  });

  it('dos GestorId con el mismo valor son iguales', () => {
    const a = GestorId.crear(UUID);
    const b = GestorId.crear(UUID);

    expect(a.ok && b.ok && a.value.equals(b.value)).toBe(true);
  });

  // La expresión regular va anclada con ^ y $: sin ellas, un texto que solo
  // contiene un UUID acabaría formando parte del nombre del esquema g_<gestorId>
  it.each([`x${UUID}`, `${UUID}; DROP SCHEMA x`])(
    'rechaza un UUID con texto alrededor: "%s"',
    (valor) => {
      const r = GestorId.crear(valor);

      expect(!r.ok && r.error).toBeInstanceOf(GestorIdInvalidoError);
    },
  );

  it('rechaza un valor que no es string aunque contenga un UUID', () => {
    const r = GestorId.crear([UUID] as unknown as string);

    expect(!r.ok && r.error).toBeInstanceOf(GestorIdInvalidoError);
  });
});
