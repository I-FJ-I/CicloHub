import {
  EstacionIdInvalidoError,
  EstacionNoEncontradaError,
  GestorIdInvalidoError,
  LatitudInvalidaError,
  LimitePlanAlcanzadoError,
} from '../../domain/errores';
import { GestorId } from '../../domain/value-objects/gestor-id';
import { EstacionMemoryRepository } from '../../infrastructure/persistence/estacion.memory.repository';
import { PublicadorEventos } from './publicador-eventos';
import { EstacionesService } from './servicio-estaciones';
import { AltaEstacionCmd } from '../../domain/ports/servicio-estaciones.port';
import { BusEventosPort } from '../../domain/ports/bus-eventos.port';

const MURCIA = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';
const CARTAGENA = '7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d';

const gestorMurcia = (): GestorId => {
  const r = GestorId.crear(MURCIA);
  if (!r.ok) throw new Error('gestor de prueba inválido');
  return r.value;
};

class BusEventosFalso extends BusEventosPort {
  publicados: { nombre: string; payload: object }[] = [];

  publish(nombre: string, payload: object): Promise<void> {
    this.publicados.push({ nombre, payload });
    return Promise.resolve();
  }
}

const cmd = (cambios: Partial<AltaEstacionCmd> = {}): AltaEstacionCmd => ({
  gestorId: MURCIA,
  plan: 'BASICO',
  nombre: 'Estación',
  capacidad: 20,
  lat: 37.99,
  lon: -1.13,
  ...cambios,
});

describe('EstacionesService.altaEstacion', () => {
  let repositorio: EstacionMemoryRepository;
  let busEventos: BusEventosFalso;
  let servicio: EstacionesService;

  beforeEach(() => {
    repositorio = new EstacionMemoryRepository();
    busEventos = new BusEventosFalso();
    servicio = new EstacionesService(
      repositorio,
      new PublicadorEventos(busEventos),
    );
  });

  const darDeAlta = async (
    n: number,
    cambios: Partial<AltaEstacionCmd> = {},
  ) => {
    for (let i = 0; i < n; i += 1) {
      await servicio.altaEstacion(cmd({ ...cambios, nombre: `Estación ${i}` }));
    }
  };

  it('guarda la estación y la devuelve', async () => {
    const r = await servicio.altaEstacion(cmd());

    expect(r.ok).toBe(true);
    expect(await repositorio.contarPorGestor(gestorMurcia())).toBe(1);
  });

  it('plan Básico: permite la décima estación', async () => {
    await darDeAlta(9);

    const r = await servicio.altaEstacion(cmd());

    expect(r.ok).toBe(true);
    expect(await repositorio.contarPorGestor(gestorMurcia())).toBe(10);
  });

  it('plan Básico: rechaza la undécima estación y no la guarda', async () => {
    await darDeAlta(10);
    const r = await servicio.altaEstacion(cmd());

    expect(!r.ok && r.error).toEqual(
      new LimitePlanAlcanzadoError('BASICO', 10),
    );
    expect(await repositorio.contarPorGestor(gestorMurcia())).toBe(10);
  });

  it('plan Premium: permite más de 10 estaciones', async () => {
    await darDeAlta(10, { plan: 'PREMIUM' });

    const r = await servicio.altaEstacion(cmd({ plan: 'PREMIUM' }));

    expect(r.ok).toBe(true);
  });

  it('las estaciones de otro gestor no cuentan para el límite', async () => {
    await darDeAlta(10, { gestorId: CARTAGENA });

    const r = await servicio.altaEstacion(cmd());

    expect(r.ok).toBe(true);
  });

  it('11 altas simultáneas del plan Básico: 10 correctas y 1 LIMITE_PLAN_ALCANZADO', async () => {
    const resultados = await Promise.all(
      Array.from({ length: 11 }, () => servicio.altaEstacion(cmd())),
    );

    expect(resultados.filter((r) => r.ok)).toHaveLength(10);
    expect(resultados.flatMap((r) => (r.ok ? [] : [r.error.codigo]))).toEqual([
      'LIMITE_PLAN_ALCANZADO',
    ]);
    expect(busEventos.publicados).toHaveLength(10);
  });

  it('comprueba el límite y guarda con una sola llamada al repositorio', async () => {
    const registrarAlta = jest.spyOn(repositorio, 'registrarAlta');
    const contar = jest.spyOn(repositorio, 'contarPorGestor');
    const guardar = jest.spyOn(repositorio, 'guardar');

    const r = await servicio.altaEstacion(cmd());

    expect(registrarAlta).toHaveBeenCalledTimes(1);
    expect(registrarAlta).toHaveBeenCalledWith(r.ok && r.value, 'BASICO');
    expect(contar).not.toHaveBeenCalled();
    expect(guardar).not.toHaveBeenCalled();
  });

  it('con datos inválidos no llama al repositorio', async () => {
    const registrarAlta = jest.spyOn(repositorio, 'registrarAlta');

    const r = await servicio.altaEstacion(cmd({ lat: 100 }));

    expect(!r.ok && r.error).toBeInstanceOf(LatitudInvalidaError);
    expect(registrarAlta).not.toHaveBeenCalled();
  });

  it('alta correcta: publica un estaciones.estacion.creada con sus datos', async () => {
    const r = await servicio.altaEstacion(cmd());
    if (!r.ok) throw new Error('alta fallida');

    expect(busEventos.publicados).toHaveLength(1);
    const [publicado] = busEventos.publicados;
    expect(publicado.nombre).toBe('estaciones.estacion.creada');
    expect(publicado.payload).toMatchObject({
      estacionId: r.value.id.id,
      gestorId: MURCIA,
      capacidad: 20,
    });
  });

  it('límite del plan alcanzado: no publica', async () => {
    await darDeAlta(10);
    busEventos.publicados = [];

    await servicio.altaEstacion(cmd());

    expect(busEventos.publicados).toHaveLength(0);
  });

  it('datos inválidos: no publica', async () => {
    await servicio.altaEstacion(cmd({ lat: 100 }));

    expect(busEventos.publicados).toHaveLength(0);
  });

  it('si el bus falla, el alta sigue siendo correcta', async () => {
    jest
      .spyOn(busEventos, 'publish')
      .mockRejectedValue(new Error('kafka caído'));

    const r = await servicio.altaEstacion(cmd());

    expect(r.ok).toBe(true);
    expect(await repositorio.contarPorGestor(gestorMurcia())).toBe(1);
  });
});

describe('EstacionesService · consultas', () => {
  const NO_EXISTE = '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d';
  let servicio: EstacionesService;

  beforeEach(() => {
    servicio = new EstacionesService(
      new EstacionMemoryRepository(),
      new PublicadorEventos(new BusEventosFalso()),
    );
  });

  const altaDe = async (gestorId: string, nombre: string) => {
    const r = await servicio.altaEstacion(cmd({ gestorId, nombre }));
    if (!r.ok) throw new Error('alta de prueba fallida');
    return r.value;
  };

  describe('listarEstaciones', () => {
    it('listado vacío si el gestor no tiene estaciones', async () => {
      const r = await servicio.listarEstaciones({ gestorId: MURCIA });

      expect(r.ok && r.value).toEqual([]);
    });

    it('devuelve solo las estaciones del gestor', async () => {
      const a = await altaDe(MURCIA, 'A');
      await altaDe(CARTAGENA, 'C');

      const r = await servicio.listarEstaciones({ gestorId: MURCIA });

      expect(r.ok && r.value).toEqual([a]);
    });

    it('gestorId inválido: error, sin lanzar excepción', async () => {
      const r = await servicio.listarEstaciones({ gestorId: 'murcia' });

      expect(!r.ok && r.error).toBeInstanceOf(GestorIdInvalidoError);
    });
  });

  describe('obtenerEstacion', () => {
    it('encontrada: devuelve la estación del gestor', async () => {
      const a = await altaDe(MURCIA, 'A');

      const r = await servicio.obtenerEstacion({
        gestorId: MURCIA,
        id: a.id.id,
      });

      expect(r.ok && r.value).toBe(a);
    });

    it('no encontrada', async () => {
      const r = await servicio.obtenerEstacion({
        gestorId: MURCIA,
        id: NO_EXISTE,
      });

      expect(!r.ok && r.error).toBeInstanceOf(EstacionNoEncontradaError);
    });

    it('de otro gestor: el mismo error que si no existiera', async () => {
      const c = await altaDe(CARTAGENA, 'C');

      const r = await servicio.obtenerEstacion({
        gestorId: MURCIA,
        id: c.id.id,
      });

      expect(!r.ok && r.error).toBeInstanceOf(EstacionNoEncontradaError);
    });

    it('id inválido: error, sin lanzar excepción', async () => {
      const r = await servicio.obtenerEstacion({ gestorId: MURCIA, id: 'abc' });

      expect(!r.ok && r.error).toBeInstanceOf(EstacionIdInvalidoError);
    });

    it('gestorId inválido: error, sin lanzar excepción', async () => {
      const r = await servicio.obtenerEstacion({
        gestorId: 'murcia',
        id: NO_EXISTE,
      });

      expect(!r.ok && r.error).toBeInstanceOf(GestorIdInvalidoError);
    });
  });
});
