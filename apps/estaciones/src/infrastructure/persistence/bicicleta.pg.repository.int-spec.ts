import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { DataSource } from 'typeorm';
import { Bicicleta } from '../../domain/aggregates/bicicleta';
import { Estacion } from '../../domain/aggregates/estacion';
import { Plan } from '../../domain/plan';
import { BicicletaId } from '../../domain/value-objects/bicicleta-id';
import { EstacionId } from '../../domain/value-objects/estacion-id';
import { GestorId } from '../../domain/value-objects/gestor-id';
import { BicicletaPgRepository } from './bicicleta.pg.repository';
import { crearDataSource, validarEntorno } from './data-source.provider';
import { EsquemaGestor } from './esquema-gestor';
import { EstacionPgRepository } from './estacion.pg.repository';
import { nombreEsquema } from './nombre-esquema';

if (existsSync('.env')) {
  process.env = { ...parseEnv(readFileSync('.env', 'utf8')), ...process.env };
}
const OPCIONES = validarEntorno();

const bicicleta = (estacion: Estacion, codigo: string): Bicicleta => {
  const r = Bicicleta.crear({
    gestorId: estacion.gestorId.valor,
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

describe('BicicletaPgRepository (integración)', () => {
  let dataSource: DataSource;
  let otraConexion: DataSource;
  let estaciones: EstacionPgRepository;
  // Dos repositorios con conexiones distintas = dos procesos
  let repositorio: BicicletaPgRepository;
  let otroProceso: BicicletaPgRepository;
  const gestores: GestorId[] = [];

  beforeAll(async () => {
    dataSource = await crearDataSource(OPCIONES);
    otraConexion = await crearDataSource(OPCIONES);
    const esquema = new EsquemaGestor(dataSource);
    estaciones = new EstacionPgRepository(esquema);
    repositorio = new BicicletaPgRepository(esquema);
    otroProceso = new BicicletaPgRepository(new EsquemaGestor(otraConexion));
  });

  afterAll(async () => {
    // Borra solo los esquemas que ha creado esta ejecución
    await Promise.all(
      gestores.map((g) =>
        dataSource.query(`DROP SCHEMA IF EXISTS ${nombreEsquema(g)} CASCADE`),
      ),
    );
    await Promise.all([dataSource.destroy(), otraConexion.destroy()]);
  });

  // Estación guardada; sin gestor, crea uno nuevo
  const nuevaEstacion = async (
    capacidad = 20,
    plan: Plan = 'BASICO',
    gestorId: string = randomUUID(),
  ): Promise<Estacion> => {
    const r = Estacion.crear({
      gestorId,
      nombre: 'Plaza Circular',
      capacidad,
      lat: 37.99,
      lon: -1.13,
    });
    if (!r.ok) throw new Error('estación de prueba inválida');
    gestores.push(r.value.gestorId);
    await estaciones.registrarAlta(r.value, plan);
    return r.value;
  };

  // Deja n bicicletas guardadas (B0, B1…) sin pasar por las reglas
  const llenar = (estacion: Estacion, n: number) =>
    dataSource.query(
      `INSERT INTO ${nombreEsquema(estacion.gestorId)}.bicicletas
         (id, codigo, modelo, estado, estacion_id, alta)
       SELECT gen_random_uuid(), 'B' || i, 'Urbana 3', 'DISPONIBLE', $1, now()
         FROM generate_series(0, $2::int - 1) AS i`,
      [estacion.id.id, n],
    );

  const total = async (estacion: Estacion): Promise<number> =>
    (
      await repositorio.listarPorEstacion(
        estacion.gestorId,
        estacionIdDe(estacion),
      )
    ).length;

  // Diez altas a la vez, repartidas entre dos procesos. Devuelve cuántas dan
  // cada resultado ('OK' o el código de error).
  const diezAltas = async (
    estacion: Estacion,
    codigo: (i: number) => string = (i) => `X${i}`,
  ): Promise<Record<string, number>> => {
    // Los dos procesos preparan antes el esquema: si no, el que lo hace por
    // primera vez llegaría tarde y las altas no coincidirían
    await Promise.all(
      [repositorio, otroProceso].map((r) =>
        r.registrarAlta(bicicleta(estacion, 'B0'), 'BASICO'),
      ),
    );
    const resultados = await Promise.all(
      Array.from({ length: 10 }, (_, i) =>
        (i % 2 === 0 ? repositorio : otroProceso).registrarAlta(
          bicicleta(estacion, codigo(i)),
          'BASICO',
        ),
      ),
    );
    const cuenta: Record<string, number> = {};
    resultados.forEach((r) => {
      const clave = r.ok ? 'OK' : r.error.codigo;
      cuenta[clave] = (cuenta[clave] ?? 0) + 1;
    });
    return cuenta;
  };

  it('guarda y recupera todos los campos, también desde otro proceso', async () => {
    const estacion = await nuevaEstacion();
    const original = bicicleta(estacion, 'mu-001');

    expect((await repositorio.registrarAlta(original, 'BASICO')).ok).toBe(true);
    const leida = await otroProceso.buscarPorId(
      estacion.gestorId,
      idDe(original),
    );

    expect(leida?.codigo.valor).toBe('MU-001');
    expect(leida?.modelo.valor).toBe('Urbana 3');
    expect(leida?.estado.valor).toBe('DISPONIBLE');
    expect(leida?.estacionId.valor).toBe(estacion.id.id);
    expect(leida?.alta.getTime()).toBe(original.alta.getTime());
  });

  it('lista solo las bicicletas de la estación, por código', async () => {
    const una = await nuevaEstacion();
    const otra = await nuevaEstacion(20, 'BASICO', una.gestorId.valor);
    await repositorio.registrarAlta(bicicleta(una, 'B2'), 'BASICO');
    await repositorio.registrarAlta(bicicleta(una, 'B1'), 'BASICO');
    await repositorio.registrarAlta(bicicleta(otra, 'B3'), 'BASICO');

    const lista = await repositorio.listarPorEstacion(
      una.gestorId,
      estacionIdDe(una),
    );

    expect(lista.map((b) => b.codigo.valor)).toEqual(['B1', 'B2']);
  });

  // En los tres casos B0 ya está guardada, así que la preparación no añade nada
  describe('diez altas simultáneas', () => {
    it('con 99 bicicletas en el plan Básico: solo entra una', async () => {
      const estacion = await nuevaEstacion(200);
      await llenar(estacion, 99);

      expect(await diezAltas(estacion)).toEqual({
        OK: 1,
        LIMITE_BICICLETAS_ALCANZADO: 9,
      });
      expect(await total(estacion)).toBe(100);
    });

    it('con un solo hueco en la estación: solo entra una', async () => {
      const estacion = await nuevaEstacion(5);
      await llenar(estacion, 4);

      expect(await diezAltas(estacion)).toEqual({
        OK: 1,
        ESTACION_SIN_HUECOS: 9,
      });
      expect(await total(estacion)).toBe(5);
    });

    it('con el mismo código: solo entra una', async () => {
      const estacion = await nuevaEstacion();
      await llenar(estacion, 1);

      expect(await diezAltas(estacion, () => 'MU-001')).toEqual({
        OK: 1,
        CODIGO_BICICLETA_REPETIDO: 9,
      });
      expect(await total(estacion)).toBe(2);
    });
  });

  it('plan Premium: supera las 100', async () => {
    const estacion = await nuevaEstacion(200, 'PREMIUM');
    await llenar(estacion, 100);

    const r = await repositorio.registrarAlta(
      bicicleta(estacion, 'X1'),
      'PREMIUM',
    );

    expect(r.ok).toBe(true);
    expect(await total(estacion)).toBe(101);
  });

  it('estación creada como Básico: pedir la bicicleta como Premium no quita el límite', async () => {
    const estacion = await nuevaEstacion(200, 'BASICO');
    await llenar(estacion, 100);

    const r = await repositorio.registrarAlta(
      bicicleta(estacion, 'X1'),
      'PREMIUM',
    );

    expect(!r.ok && r.error.codigo).toBe('LIMITE_BICICLETAS_ALCANZADO');
  });

  describe('dos gestores', () => {
    it('pueden usar el mismo código', async () => {
      const murcia = await nuevaEstacion();
      const cartagena = await nuevaEstacion();

      const altas = await Promise.all(
        [murcia, cartagena].map((e) =>
          repositorio.registrarAlta(bicicleta(e, 'B1'), 'BASICO'),
        ),
      );

      expect(altas.every((r) => r.ok)).toBe(true);
    });

    it('uno no ve las bicicletas del otro ni puede usar su estación', async () => {
      const murcia = await nuevaEstacion();
      const cartagena = await nuevaEstacion();
      const deMurcia = bicicleta(murcia, 'B1');
      await repositorio.registrarAlta(deMurcia, 'BASICO');

      expect(
        await repositorio.buscarPorId(cartagena.gestorId, idDe(deMurcia)),
      ).toBeNull();

      const intrusa = Bicicleta.crear({
        gestorId: cartagena.gestorId.valor,
        codigo: 'B2',
        modelo: 'Urbana 3',
        estacionId: murcia.id.id,
      });
      if (!intrusa.ok) throw new Error('bicicleta de prueba inválida');
      const r = await repositorio.registrarAlta(intrusa.value, 'BASICO');
      expect(!r.ok && r.error.codigo).toBe('ESTACION_NO_ENCONTRADA');
    });
  });

  it('la tabla rechaza un código repetido y una estación que no existe', async () => {
    const estacion = await nuevaEstacion();
    await llenar(estacion, 1);
    const insertar = (codigo: string, estacionId: string) =>
      dataSource.query(
        `INSERT INTO ${nombreEsquema(estacion.gestorId)}.bicicletas
           (id, codigo, modelo, estado, estacion_id, alta)
         VALUES (gen_random_uuid(), $1, 'Urbana 3', 'DISPONIBLE', $2, now())`,
        [codigo, estacionId],
      );

    // Códigos de PostgreSQL: 23505 = UNIQUE, 23503 = clave ajena
    await expect(insertar('B0', estacion.id.id)).rejects.toMatchObject({
      code: '23505',
    });
    await expect(insertar('B1', randomUUID())).rejects.toMatchObject({
      code: '23503',
    });
  });

  it('esquema anterior, sin bicicletas ni su límite: se crean al arrancar', async () => {
    const estacion = await nuevaEstacion();
    const esquema = nombreEsquema(estacion.gestorId);
    await dataSource.query(`DROP TABLE ${esquema}.bicicletas`);
    await dataSource.query(
      `DELETE FROM ${esquema}.limites_plan WHERE recurso = 'bicicletas'`,
    );

    // Un EsquemaGestor nuevo simula el reinicio del servicio
    const reiniciado = new BicicletaPgRepository(new EsquemaGestor(dataSource));
    const r = await reiniciado.registrarAlta(
      bicicleta(estacion, 'B1'),
      'BASICO',
    );

    expect(r.ok).toBe(true);
    expect(await total(estacion)).toBe(1);
  });
});
