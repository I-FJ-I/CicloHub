import { Capacidad } from '../value-objects/capacidad';
import { Coordenadas } from '../value-objects/coordenadas';
import { GestorId } from '../value-objects/gestor-id';
import { NombreEstacion } from '../value-objects/nombre-estacion';
import {
  CapacidadInvalidaError,
  GestorIdInvalidoError,
  LatitudInvalidaError,
  NombreEstacionDemasiadoLargoError,
  NombreEstacionVacioError,
} from '../errores';
import { DatosEstacion, Estacion } from './estacion';
import { EstacionDadaDeAltaEvent } from '../events/eventos';

const GESTOR = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';

const datosValidos: DatosEstacion = {
  gestorId: GESTOR,
  nombre: 'Plaza Circular',
  capacidad: 20,
  lat: 37.99,
  lon: -1.13,
};

// Solo para los tests: convierte un Result de VO en su valor
const valor = <T>(r: { ok: true; value: T } | { ok: false }): T => {
  if (!r.ok) throw new Error('dato de prueba inválido');
  return r.value;
};

describe('Estacion', () => {
  it('crea una estación válida y registra el evento de alta', () => {
    const r = Estacion.crear(datosValidos);

    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.nombre.valor).toBe('Plaza Circular');
    expect(r.value.capacidad.valor).toBe(20);
    const eventos = r.value.pullDomainEvents();
    expect(eventos).toHaveLength(1);
    expect(eventos[0]).toBeInstanceOf(EstacionDadaDeAltaEvent);
    expect(eventos[0]).toMatchObject({
      estacionId: r.value.id.id,
      gestorId: GESTOR,
      capacidad: r.value.capacidad.valor,
    });
  });

  // Las reglas concretas se prueban en el spec de cada VO; aquí solo se
  // comprueba que el agregado propaga el error de cada uno.
  it.each([
    [{ gestorId: 'murcia' }, GestorIdInvalidoError],
    [{ nombre: '' }, NombreEstacionVacioError],
    [{ nombre: 'a'.repeat(101) }, NombreEstacionDemasiadoLargoError],
    [{ capacidad: 0 }, CapacidadInvalidaError],
    [{ lat: 100 }, LatitudInvalidaError],
  ])('propaga el error del VO con %o', (cambios, tipoError) => {
    const r = Estacion.crear({ ...datosValidos, ...cambios });

    expect(!r.ok && r.error).toBeInstanceOf(tipoError);
  });

  it('reconstruir no emite eventos y conserva el id', () => {
    const id = '0b6f3a3e-6b8e-4f8b-9d1a-2f3c4d5e6f70';
    const alta = new Date('2026-12-01T10:30:00.000Z');

    const estacion = Estacion.reconstruir(
      id,
      valor(GestorId.crear(GESTOR)),
      valor(NombreEstacion.crear('Plaza Circular')),
      valor(Capacidad.crear(20)),
      valor(Coordenadas.crear(37.99, -1.13)),
      alta,
    );

    expect(estacion.id.id).toBe(id);
    expect(estacion.pullDomainEvents()).toHaveLength(0);
  });
});
