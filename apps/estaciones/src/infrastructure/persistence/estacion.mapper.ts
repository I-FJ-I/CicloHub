import { DomainError, Result } from '@app/core';
import { Estacion } from '../../domain/aggregates/estacion';
import { Capacidad } from '../../domain/value-objects/capacidad';
import { Coordenadas } from '../../domain/value-objects/coordenadas';
import { GestorId } from '../../domain/value-objects/gestor-id';
import { NombreEstacion } from '../../domain/value-objects/nombre-estacion';
import { EstacionEntity } from './estacion.entity';

// Lo que hay en la BD se validó al guardarlo: en caso de fallo, es de infraestructura
const valido = <T>(resultado: Result<T, DomainError>, campo: string): T => {
  if (!resultado.ok) {
    throw new Error(
      `Estación corrupta en la base de datos (${campo}): ${resultado.error.mensaje}`,
    );
  }
  return resultado.value;
};

// La entidad no guarda el gestorId, el repositorio lo aporta al reconstruir
export const EstacionMapper = {
  toPersistence(estacion: Estacion): EstacionEntity {
    const entity = new EstacionEntity();
    entity.id = estacion.id.id;
    entity.nombre = estacion.nombre.valor;
    entity.capacidad = estacion.capacidad.valor;
    entity.ubicacion = {
      type: 'Point',
      coordinates: [estacion.coordenadas.lon, estacion.coordenadas.lat],
    };
    entity.alta = estacion.alta;
    return entity;
  },

  fromPersistence(entity: EstacionEntity, gestorId: GestorId): Estacion {
    const [lon, lat] = entity.ubicacion.coordinates;
    return Estacion.reconstruir(
      entity.id,
      gestorId,
      valido(NombreEstacion.crear(entity.nombre), 'nombre'),
      valido(Capacidad.crear(entity.capacidad), 'capacidad'),
      valido(Coordenadas.crear(lat, lon), 'ubicación'),
      entity.alta,
    );
  },
};
