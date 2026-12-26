import type { Estacion } from '../../domain/aggregates/estacion';
import { BusEventosPort } from '../../domain/ports/bus-eventos.port';
import {
  Disponibilidad,
  DisponibilidadLectura,
} from '../../domain/ports/disponibilidad-lectura.port';
import { EstacionMemoryRepository } from '../../infrastructure/persistence/estacion.memory.repository';
import { PublicadorEventos } from './publicador-eventos';
import { EstacionesService } from './servicio-estaciones';
import { ServicioDisponibilidad } from './servicio-disponibilidad';

const MURCIA = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';
const CARTAGENA = '7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d';
const INEXISTENTE = '0b6f3a3e-6b8e-4f8b-9d1a-2f3c4d5e6f70';

class BusEventosFalso extends BusEventosPort {
  publish(): Promise<void> {
    return Promise.resolve();
  }
}

// Doble del modelo de lectura: guarda la disponibilidad por id de estación
class DisponibilidadLecturaFalsa extends DisponibilidadLectura {
  readonly datos = new Map<string, Disponibilidad>();

  obtener(estacion: Estacion): Promise<Disponibilidad | null> {
    return Promise.resolve(this.datos.get(estacion.id.id) ?? null);
  }
}

describe('ServicioDisponibilidad.obtenerDisponibilidad', () => {
  let estaciones: EstacionesService;
  let lectura: DisponibilidadLecturaFalsa;
  let servicio: ServicioDisponibilidad;
  let estacionId: string;

  beforeEach(async () => {
    estaciones = new EstacionesService(
      new EstacionMemoryRepository(),
      new PublicadorEventos(new BusEventosFalso()),
    );
    lectura = new DisponibilidadLecturaFalsa();
    servicio = new ServicioDisponibilidad(estaciones, lectura);

    const alta = await estaciones.altaEstacion({
      gestorId: MURCIA,
      plan: 'BASICO',
      nombre: 'Plaza Circular',
      capacidad: 20,
      lat: 37.99,
      lon: -1.13,
    });
    if (!alta.ok) throw new Error('alta de prueba fallida');
    estacionId = alta.value.id.id;
  });

  it('devuelve la disponibilidad calculada por el proyector', async () => {
    lectura.datos.set(estacionId, { bicis: 0, libres: 20, estado: 'ABIERTA' });

    const r = await servicio.obtenerDisponibilidad({
      gestorId: MURCIA,
      id: estacionId,
    });

    expect(r).toEqual({
      ok: true,
      value: { bicis: 0, libres: 20, estado: 'ABIERTA' },
    });
  });

  it('estación existente sin disponibilidad aún: DISPONIBILIDAD_NO_CALCULADA', async () => {
    const r = await servicio.obtenerDisponibilidad({
      gestorId: MURCIA,
      id: estacionId,
    });

    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error.codigo).toBe('DISPONIBILIDAD_NO_CALCULADA');
      expect(r.error.mensaje).toContain(estacionId);
    }
  });

  it('estación que no existe: ESTACION_NO_ENCONTRADA', async () => {
    const r = await servicio.obtenerDisponibilidad({
      gestorId: MURCIA,
      id: INEXISTENTE,
    });

    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.codigo).toBe('ESTACION_NO_ENCONTRADA');
  });

  it('estación de otro gestor: ESTACION_NO_ENCONTRADA y no lee Redis', async () => {
    lectura.datos.set(estacionId, { bicis: 0, libres: 20, estado: 'ABIERTA' });
    const obtener = jest.spyOn(lectura, 'obtener');

    const r = await servicio.obtenerDisponibilidad({
      gestorId: CARTAGENA,
      id: estacionId,
    });

    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.codigo).toBe('ESTACION_NO_ENCONTRADA');
    expect(obtener).not.toHaveBeenCalled();
  });

  it('id con formato inválido: ESTACION_ID_INVALIDO', async () => {
    const r = await servicio.obtenerDisponibilidad({
      gestorId: MURCIA,
      id: 'no-es-un-uuid',
    });

    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.codigo).toBe('ESTACION_ID_INVALIDO');
  });
});
