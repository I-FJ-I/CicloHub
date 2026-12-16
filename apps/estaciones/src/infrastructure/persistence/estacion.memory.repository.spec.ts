import { Estacion } from '../../domain/aggregates/estacion';
import { EstacionId } from '../../domain/value-objects/estacion-id';
import { GestorId } from '../../domain/value-objects/gestor-id';
import { EstacionMemoryRepository } from './estacion.memory.repository';

const MURCIA = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';
const CARTAGENA = '7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d';
const NO_EXISTE = '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d';

const gestor = (valor: string): GestorId => {
  const r = GestorId.crear(valor);
  if (!r.ok) throw new Error('gestor de prueba inválido');
  return r.value;
};

const idDe = (valor: string): EstacionId => {
  const r = EstacionId.crear(valor);
  if (!r.ok) throw new Error('id de prueba inválido');
  return r.value;
};

const estacion = (gestorId: string, nombre: string): Estacion => {
  const r = Estacion.crear({ gestorId, nombre, capacidad: 10, lat: 0, lon: 0 });
  if (!r.ok) throw new Error('estación de prueba inválida');
  return r.value;
};

describe('EstacionMemoryRepository', () => {
  let repositorio: EstacionMemoryRepository;

  beforeEach(() => {
    repositorio = new EstacionMemoryRepository();
  });

  describe('listarPorGestor', () => {
    it('devuelve [] si el gestor no tiene estaciones', async () => {
      await expect(
        repositorio.listarPorGestor(gestor(MURCIA)),
      ).resolves.toEqual([]);
    });

    it('devuelve solo las estaciones del gestor', async () => {
      const a = estacion(MURCIA, 'A');
      const b = estacion(MURCIA, 'B');
      await repositorio.guardar(a);
      await repositorio.guardar(b);
      await repositorio.guardar(estacion(CARTAGENA, 'C'));

      const lista = await repositorio.listarPorGestor(gestor(MURCIA));

      expect(lista).toEqual([a, b]);
    });
  });

  describe('buscarPorId', () => {
    it('devuelve la estación si es del gestor', async () => {
      const a = estacion(MURCIA, 'A');
      await repositorio.guardar(a);

      await expect(
        repositorio.buscarPorId(gestor(MURCIA), idDe(a.id.id)),
      ).resolves.toBe(a);
    });

    it('devuelve null si no existe', async () => {
      await expect(
        repositorio.buscarPorId(gestor(MURCIA), idDe(NO_EXISTE)),
      ).resolves.toBeNull();
    });

    it('devuelve null si es de otro gestor', async () => {
      const c = estacion(CARTAGENA, 'C');
      await repositorio.guardar(c);

      await expect(
        repositorio.buscarPorId(gestor(MURCIA), idDe(c.id.id)),
      ).resolves.toBeNull();
    });
  });
});
