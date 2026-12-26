import { Estacion } from '../../domain/aggregates/estacion';
import { EstacionId } from '../../domain/value-objects/estacion-id';
import { GestorId } from '../../domain/value-objects/gestor-id';
import { EstacionMemoryRepository } from './estacion.memory.repository';
import { Plan } from '../../domain/plan';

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

  describe('guardarConLimite', () => {
    const altas = async (n: number, plan: Plan): Promise<void> => {
      for (let i = 0; i < n; i += 1) {
        await repositorio.registrarAlta(estacion(MURCIA, `E${i}`), plan);
      }
    };

    it('plan Básico: guarda 10 y rechaza la undécima con el límite', async () => {
      await altas(10, 'BASICO');

      await expect(
        repositorio.registrarAlta(estacion(MURCIA, 'Once'), 'BASICO'),
      ).resolves.toEqual({ guardada: false, limite: 10 });
      expect(await repositorio.contarPorGestor(gestor(MURCIA))).toBe(10);
    });

    it('plan Premium: guarda más de 10', async () => {
      await altas(11, 'PREMIUM');

      expect(await repositorio.contarPorGestor(gestor(MURCIA))).toBe(11);
    });

    // Test temporal hasta que se impelemente la actualización del límite.
    it('el límite se fija en la primera alta y no cambia con el plan', async () => {
      await altas(10, 'BASICO');

      await expect(
        repositorio.registrarAlta(estacion(MURCIA, 'Once'), 'PREMIUM'),
      ).resolves.toEqual({ guardada: false, limite: 10 });
    });

    it('cada gestor tiene su propio límite', async () => {
      await altas(10, 'BASICO');

      await expect(
        repositorio.registrarAlta(estacion(CARTAGENA, 'Una'), 'BASICO'),
      ).resolves.toEqual({ guardada: true });
    });
  });
});
