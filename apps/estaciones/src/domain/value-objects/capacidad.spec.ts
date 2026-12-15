import { Capacidad } from './capacidad';
import { CapacidadInvalidaError } from '../errores';

describe('Capacidad', () => {
  it('acepta la capacidad mínima (1)', () => {
    const r = Capacidad.crear(1);

    expect(r.ok && r.value.valor).toBe(1);
  });

  it.each([0, -1, 2.5, Number.NaN])('rechaza %d', (valor) => {
    const r = Capacidad.crear(valor);

    expect(!r.ok && r.error).toBeInstanceOf(CapacidadInvalidaError);
  });
});
