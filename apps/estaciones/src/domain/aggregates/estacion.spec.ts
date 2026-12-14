import { Coordenadas } from '../value-objects/coordenadas';
import {
  CapacidadInvalidaError,
  CoordenadasInvalidasError,
  NombreEstacionInvalidoError,
} from '../errores';
import { DatosEstacion, Estacion } from './estacion';
import { EstacionDadaDeAltaEvent } from '../events/eventos';

const datosValidos: DatosEstacion = {
  gestorId: 'murcia',
  nombre: 'Plaza Circular',
  capacidad: 20,
  lat: 37.99,
  lon: -1.13,
};

describe('Estacion', () => {
  it('crea una estación válida y registra el evento de alta', () => {
    const r = Estacion.crear(datosValidos);

    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const eventos = r.value.pullDomainEvents();
    expect(eventos).toHaveLength(1);
    expect(eventos[0]).toBeInstanceOf(EstacionDadaDeAltaEvent);
    expect((eventos[0] as EstacionDadaDeAltaEvent).estacionId).toBe(
      r.value.id.id,
    );
  });

  it('quita los espacios del nombre', () => {
    const r = Estacion.crear({ ...datosValidos, nombre: '  Plaza  ' });

    expect(r.ok && r.value.nombre).toBe('Plaza');
  });

  it.each(['', '   '])('rechaza el nombre "%s"', (nombre) => {
    const r = Estacion.crear({ ...datosValidos, nombre });

    expect(!r.ok && r.error).toBeInstanceOf(NombreEstacionInvalidoError);
  });

  it.each([0, -1, 2.5])('rechaza la capacidad %d', (capacidad) => {
    const r = Estacion.crear({ ...datosValidos, capacidad });

    expect(!r.ok && r.error).toBeInstanceOf(CapacidadInvalidaError);
  });

  it('acepta la capacidad mínima (1)', () => {
    expect(Estacion.crear({ ...datosValidos, capacidad: 1 }).ok).toBe(true);
  });

  it('propaga el error de coordenadas inválidas', () => {
    const r = Estacion.crear({ ...datosValidos, lat: 100 });

    expect(!r.ok && r.error).toBeInstanceOf(CoordenadasInvalidasError);
  });

  it('reconstruir no emite eventos y conserva el id', () => {
    const coordenadas = Coordenadas.crear(37.99, -1.13);
    if (!coordenadas.ok) throw new Error('coordenadas de prueba inválidas');
    const id = '0b6f3a3e-6b8e-4f8b-9d1a-2f3c4d5e6f70';

    const estacion = Estacion.reconstruir(
      id,
      'murcia',
      'Plaza Circular',
      20,
      coordenadas.value,
    );

    expect(estacion.id.id).toBe(id);
    expect(estacion.pullDomainEvents()).toHaveLength(0);
  });
});
