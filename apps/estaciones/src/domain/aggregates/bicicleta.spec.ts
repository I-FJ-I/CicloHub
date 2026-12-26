import {
  CodigoBicicletaVacioError,
  EstacionIdInvalidoError,
  GestorIdInvalidoError,
  ModeloBicicletaVacioError,
} from '../errores';
import { BicicletaDadaDeAltaEvent } from '../events/bicicleta-dada-de-alta.event';
import { Bicicleta, DatosBicicleta } from './bicicleta';

const GESTOR = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';
const ESTACION = '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d';

const datos = (cambios: Partial<DatosBicicleta> = {}): DatosBicicleta => ({
  gestorId: GESTOR,
  codigo: 'mu-001',
  modelo: 'Urbana 3',
  estacionId: ESTACION,
  ...cambios,
});

const crear = (): Bicicleta => {
  const r = Bicicleta.crear(datos());
  if (!r.ok) throw new Error('bicicleta de prueba inválida');
  return r.value;
};

describe('Bicicleta', () => {
  describe('crear', () => {
    it('queda disponible en su estación, con su fecha de alta', () => {
      const antes = Date.now();
      const bicicleta = crear();

      expect(bicicleta.gestorId.valor).toBe(GESTOR);
      expect(bicicleta.codigo.valor).toBe('MU-001');
      expect(bicicleta.modelo.valor).toBe('Urbana 3');
      expect(bicicleta.estado.valor).toBe('DISPONIBLE');
      expect(bicicleta.estacionId.valor).toBe(ESTACION);
      expect(bicicleta.alta.getTime()).toBeGreaterThanOrEqual(antes);
      expect(bicicleta.alta.getTime()).toBeLessThanOrEqual(Date.now());
    });

    it('registra un único evento de alta con sus datos', () => {
      const bicicleta = crear();

      const eventos = bicicleta.pullDomainEvents();

      expect(eventos).toHaveLength(1);
      expect(eventos[0]).toBeInstanceOf(BicicletaDadaDeAltaEvent);
      expect(eventos[0]).toMatchObject({
        bicicletaId: bicicleta.id.id,
        gestorId: GESTOR,
        estacionId: ESTACION,
        codigo: 'MU-001',
      });
    });

    it.each([
      [{ gestorId: 'murcia' }, GestorIdInvalidoError],
      [{ codigo: '' }, CodigoBicicletaVacioError],
      [{ modelo: '' }, ModeloBicicletaVacioError],
      [{ estacionId: 'abc' }, EstacionIdInvalidoError],
    ])('con %o devuelve su error', (cambios, clase) => {
      const r = Bicicleta.crear(datos(cambios));

      expect(!r.ok && r.error).toBeInstanceOf(clase);
    });
  });

  describe('reconstruir', () => {
    it('conserva el id y los datos, y no registra eventos', () => {
      const { id, gestorId, codigo, modelo, estado, estacionId, alta } =
        crear();

      const copia = Bicicleta.reconstruir(id.id, {
        gestorId,
        codigo,
        modelo,
        estado,
        estacionId,
        alta,
      });

      expect(copia.id.id).toBe(id.id);
      expect(copia.codigo).toBe(codigo);
      expect(copia.alta).toBe(alta);
      expect(copia.pullDomainEvents()).toHaveLength(0);
    });
  });
});
