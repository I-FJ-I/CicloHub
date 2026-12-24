import { Estacion } from '../../domain/aggregates/estacion';
import { GestorId } from '../../domain/value-objects/gestor-id';
import { EstacionEntity } from './estacion.entity';
import { EstacionMapper } from './estacion.mapper';

const GESTOR = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';

const gestorId = (): GestorId => {
  const r = GestorId.crear(GESTOR);
  if (!r.ok) throw new Error('gestor de prueba inválido');
  return r.value;
};

const estacion = (): Estacion => {
  const r = Estacion.crear({
    gestorId: GESTOR,
    nombre: 'Plaza Circular',
    capacidad: 20,
    lat: 37.99,
    lon: -1.13,
  });
  if (!r.ok) throw new Error('estación de prueba inválida');
  return r.value;
};

describe('EstacionMapper', () => {
  describe('toPersistence', () => {
    it('copia id, nombre, capacidad, alta y ubicación del agregado', () => {
      const original = estacion();

      const entity = EstacionMapper.toPersistence(original);

      expect(entity.id).toBe(original.id.id);
      expect(entity.nombre).toBe(original.nombre.valor);
      expect(entity.capacidad).toBe(original.capacidad.valor);
      expect(entity.alta).toBe(original.alta);
      expect(entity.ubicacion.coordinates).toEqual([
        original.coordenadas.lon,
        original.coordenadas.lat,
      ]);
    });
  });

  describe('fromPersistence', () => {
    it('reconstruye el agregado con todos los campos', () => {
      const original = estacion();
      const entity = Object.assign(new EstacionEntity(), {
        id: original.id.id,
        nombre: original.nombre.valor,
        capacidad: original.capacidad.valor,
        ubicacion: {
          type: 'Point',
          coordinates: [original.coordenadas.lon, original.coordenadas.lat],
        },
        alta: original.alta,
      });

      const e = EstacionMapper.fromPersistence(entity, gestorId());

      expect(e.id.id).toBe(original.id.id);
      expect(e.gestorId.equals(gestorId())).toBe(true);
      expect(e.nombre.valor).toBe(original.nombre.valor);
      expect(e.capacidad.valor).toBe(original.capacidad.valor);
      expect(e.coordenadas.equals(original.coordenadas)).toBe(true);
      expect(e.alta).toBe(original.alta);
      expect(e.pullDomainEvents()).toHaveLength(0);
    });

    it('una fila corrupta lanza un error de infraestructura', () => {
      const entity = EstacionMapper.toPersistence(estacion());
      entity.capacidad = 0;

      expect(() => EstacionMapper.fromPersistence(entity, gestorId())).toThrow(
        /corrupta.*capacidad/,
      );
    });
  });

  it('toPersistence y fromPersistence son inversas', () => {
    const original = estacion();

    const vuelta = EstacionMapper.fromPersistence(
      EstacionMapper.toPersistence(original),
      gestorId(),
    );

    expect(vuelta.id.id).toBe(original.id.id);
    expect(vuelta.gestorId.equals(original.gestorId)).toBe(true);
    expect(vuelta.nombre.valor).toBe(original.nombre.valor);
    expect(vuelta.capacidad.valor).toBe(original.capacidad.valor);
    expect(vuelta.coordenadas.equals(original.coordenadas)).toBe(true);
    expect(vuelta.alta).toEqual(original.alta);
  });
});
