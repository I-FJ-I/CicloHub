import { AggregateRoot, err, ok, Result, UniqueEntityID } from '@app/core';
import { Coordenadas } from '../value-objects/coordenadas';
import {
  CapacidadInvalidaError,
  ErrorCrearEstacion,
  NombreEstacionInvalidoError,
} from '../errores';
import { EstacionDadaDeAltaEvent } from '../events/eventos';

export interface DatosEstacion {
  gestorId: string;
  nombre: string;
  capacidad: number;
  lat: number;
  lon: number;
}

export class Estacion extends AggregateRoot {
  private constructor(
    readonly gestorId: string,
    readonly nombre: string,
    readonly capacidad: number,
    readonly coordenadas: Coordenadas,
    id?: UniqueEntityID,
  ) {
    super(id);
  }

  // Alta de una estación nueva: valida las reglas y registra el evento.
  static crear(datos: DatosEstacion): Result<Estacion, ErrorCrearEstacion> {
    const nombre = datos.nombre?.trim();
    if (!nombre) {
      return err(new NombreEstacionInvalidoError());
    }
    if (!Number.isInteger(datos.capacidad) || datos.capacidad <= 0) {
      return err(new CapacidadInvalidaError(datos.capacidad));
    }
    const coordenadas = Coordenadas.crear(datos.lat, datos.lon);
    if (!coordenadas.ok) {
      return coordenadas;
    }

    const estacion = new Estacion(
      datos.gestorId,
      nombre,
      datos.capacidad,
      coordenadas.value,
    );
    estacion.addDomainEvent(
      new EstacionDadaDeAltaEvent(estacion.id.id, estacion.gestorId),
    );
    return ok(estacion);
  }

  // Reconstrucción desde la persistencia: los datos ya se validaron al darla
  // de alta, así que no se vuelve a emitir el evento.
  static reconstruir(
    id: string,
    gestorId: string,
    nombre: string,
    capacidad: number,
    coordenadas: Coordenadas,
  ): Estacion {
    return new Estacion(
      gestorId,
      nombre,
      capacidad,
      coordenadas,
      UniqueEntityID.create(id),
    );
  }
}
