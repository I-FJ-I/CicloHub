import { EstadoBicicletaInvalidoError } from '../errores';
import { EstadoBicicleta } from './estado-bicicleta';

describe('EstadoBicicleta', () => {
  it('DISPONIBLE es un estado válido', () => {
    const r = EstadoBicicleta.crear('DISPONIBLE');

    expect(r.ok && r.value.equals(EstadoBicicleta.DISPONIBLE)).toBe(true);
    expect(EstadoBicicleta.DISPONIBLE.valor).toBe('DISPONIBLE');
  });

  it.each(['', 'disponible', 'ROTA'])('rechaza "%s"', (valor) => {
    const r = EstadoBicicleta.crear(valor);

    expect(!r.ok && r.error).toEqual(new EstadoBicicletaInvalidoError(valor));
  });
});
