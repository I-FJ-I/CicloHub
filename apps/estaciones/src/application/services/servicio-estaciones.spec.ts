import {
  LatitudInvalidaError,
  LimitePlanAlcanzadoError,
} from '../../domain/errores';
import { GestorId } from '../../domain/value-objects/gestor-id';
import { EstacionMemoryRepository } from '../../infrastructure/persistence/estacion.memory.repository';
import { EstacionesService } from './servicio-estaciones';
import { AltaEstacionCmd } from '../../domain/ports/servicio-estaciones.port';

const MURCIA = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';
const CARTAGENA = '7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d';

const gestorMurcia = (): GestorId => {
  const r = GestorId.crear(MURCIA);
  if (!r.ok) throw new Error('gestor de prueba inválido');
  return r.value;
};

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
  let servicio: EstacionesService;

  beforeEach(() => {
    repositorio = new EstacionMemoryRepository();
    servicio = new EstacionesService(repositorio);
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

    expect(!r.ok && r.error).toBeInstanceOf(LimitePlanAlcanzadoError);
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

  it('con datos inválidos no consulta el repositorio', async () => {
    const contar = jest.spyOn(repositorio, 'contarPorGestor');

    const r = await servicio.altaEstacion(cmd({ lat: 100 }));

    expect(!r.ok && r.error).toBeInstanceOf(LatitudInvalidaError);
    expect(contar).not.toHaveBeenCalled();
  });
});
