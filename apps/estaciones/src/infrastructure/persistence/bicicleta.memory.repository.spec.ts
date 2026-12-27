import { Bicicleta } from '../../domain/aggregates/bicicleta';
import { Estacion } from '../../domain/aggregates/estacion';
import { Plan } from '../../domain/plan';
import { BicicletaId } from '../../domain/value-objects/bicicleta-id';
import { EstacionId } from '../../domain/value-objects/estacion-id';
import { BicicletaMemoryRepository } from './bicicleta.memory.repository';
import { EstacionMemoryRepository } from './estacion.memory.repository';

const MURCIA = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';
const CARTAGENA = '7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d';

const bicicleta = (
  estacion: Estacion,
  codigo: string,
  gestorId = estacion.gestorId.valor,
): Bicicleta => {
  const r = Bicicleta.crear({
    gestorId,
    codigo,
    modelo: 'Urbana 3',
    estacionId: estacion.id.id,
  });
  if (!r.ok) throw new Error('bicicleta de prueba inválida');
  return r.value;
};

const idDe = (b: Bicicleta): BicicletaId => {
  const r = BicicletaId.crear(b.id.id);
  if (!r.ok) throw new Error('id de prueba inválido');
  return r.value;
};

const estacionIdDe = (e: Estacion): EstacionId => {
  const r = EstacionId.crear(e.id.id);
  if (!r.ok) throw new Error('id de prueba inválido');
  return r.value;
};

describe('BicicletaMemoryRepository', () => {
  let estaciones: EstacionMemoryRepository;
  let repositorio: BicicletaMemoryRepository;

  beforeEach(() => {
    estaciones = new EstacionMemoryRepository();
    repositorio = new BicicletaMemoryRepository(estaciones);
  });

  const nuevaEstacion = async (
    capacidad = 20,
    gestorId = MURCIA,
  ): Promise<Estacion> => {
    const r = Estacion.crear({
      gestorId,
      nombre: 'Plaza Circular',
      capacidad,
      lat: 37.99,
      lon: -1.13,
    });
    if (!r.ok) throw new Error('estación de prueba inválida');
    await estaciones.guardar(r.value);
    return r.value;
  };

  // Altas a la vez. Devuelve 'OK' o el código de error de cada una.
  const altas = async (
    bicicletas: Bicicleta[],
    plan: Plan = 'BASICO',
  ): Promise<string[]> => {
    const resultados = await Promise.all(
      bicicletas.map((b) => repositorio.registrarAlta(b, plan)),
    );
    return resultados.map((r) => (r.ok ? 'OK' : r.error.codigo));
  };

  const varias = (estacion: Estacion, n: number, prefijo = 'B'): Bicicleta[] =>
    Array.from({ length: n }, (_, i) => bicicleta(estacion, `${prefijo}${i}`));

  describe('registrarAlta', () => {
    it('diez altas simultáneas con un solo hueco: solo entra una', async () => {
      const estacion = await nuevaEstacion(1);

      const r = await altas(varias(estacion, 10));

      expect(r.filter((x) => x === 'OK')).toHaveLength(1);
      expect(r.filter((x) => x === 'ESTACION_SIN_HUECOS')).toHaveLength(9);
    });

    it('diez altas simultáneas con el mismo código: solo entra una', async () => {
      const estacion = await nuevaEstacion();

      const r = await altas(
        Array.from({ length: 10 }, () => bicicleta(estacion, 'MU-001')),
      );

      expect(r.filter((x) => x === 'OK')).toHaveLength(1);
      expect(r.filter((x) => x === 'CODIGO_BICICLETA_REPETIDO')).toHaveLength(
        9,
      );
    });

    it('plan Básico: con 99 bicicletas, de diez altas simultáneas entra una', async () => {
      const estacion = await nuevaEstacion(200);
      await altas(varias(estacion, 99));

      const r = await altas(varias(estacion, 10, 'X'));

      expect(r.filter((x) => x === 'OK')).toHaveLength(1);
      expect(r.filter((x) => x === 'LIMITE_BICICLETAS_ALCANZADO')).toHaveLength(
        9,
      );
    });

    it('plan Premium: supera las 100', async () => {
      const estacion = await nuevaEstacion(200);

      const r = await altas(varias(estacion, 101), 'PREMIUM');

      expect(r.every((x) => x === 'OK')).toBe(true);
    });

    it('la estación de otro gestor no existe para este', async () => {
      const deMurcia = await nuevaEstacion();

      expect(await altas([bicicleta(deMurcia, 'B1', CARTAGENA)])).toEqual([
        'ESTACION_NO_ENCONTRADA',
      ]);
    });

    it('dos gestores pueden usar el mismo código', async () => {
      const murcia = await nuevaEstacion();
      const cartagena = await nuevaEstacion(20, CARTAGENA);

      expect(
        await altas([bicicleta(murcia, 'B1'), bicicleta(cartagena, 'B1')]),
      ).toEqual(['OK', 'OK']);
    });
  });

  it('listarPorEstacion devuelve solo las de esa estación, por código', async () => {
    const una = await nuevaEstacion();
    const otra = await nuevaEstacion();
    await altas([
      bicicleta(una, 'B2'),
      bicicleta(una, 'B1'),
      bicicleta(otra, 'B3'),
    ]);

    const lista = await repositorio.listarPorEstacion(
      una.gestorId,
      estacionIdDe(una),
    );

    expect(lista.map((b) => b.codigo.valor)).toEqual(['B1', 'B2']);
  });

  it('buscarPorId devuelve la bicicleta a su gestor y null a otro', async () => {
    const murcia = await nuevaEstacion();
    const cartagena = await nuevaEstacion(20, CARTAGENA);
    const b = bicicleta(murcia, 'B1');
    await altas([b]);

    expect(await repositorio.buscarPorId(murcia.gestorId, idDe(b))).toBe(b);
    expect(
      await repositorio.buscarPorId(cartagena.gestorId, idDe(b)),
    ).toBeNull();
  });
});
