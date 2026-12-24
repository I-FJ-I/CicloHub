import { GestorId } from '../../domain/value-objects/gestor-id';
import { nombreEsquema } from './nombre-esquema';

const gestor = (valor: string): GestorId => {
  const r = GestorId.crear(valor);
  if (!r.ok) throw new Error('gestor de prueba inválido');
  return r.value;
};

describe('nombreEsquema', () => {
  it('g_ + UUID sin guiones', () => {
    const esquema = nombreEsquema(
      gestor('3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b'),
    );

    expect(esquema).toBe('"g_3f1c2a4b5d6e4f708a9b0c1d2e3f4a5b"');
  });
});
