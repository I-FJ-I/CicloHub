import { AggregateRoot, ok, Result, UniqueEntityID } from '@app/core';
import { Capacidad } from '../value-objects/capacidad';
import { Coordenadas } from '../value-objects/coordenadas';
import { GestorId } from '../value-objects/gestor-id';
import { NombreEstacion } from '../value-objects/nombre-estacion';
import { ErrorCrearEstacion } from '../errores';
import { EstacionDadaDeAltaEvent } from '../events/eventos';

// Datos de entrada en primitivos: llegan así desde fuera del dominio
export interface DatosEstacion {
  gestorId: string;
  nombre: string;
  capacidad: number;
  lat: number;
  lon: number;
}

export class Estacion extends AggregateRoot {
  private constructor(
    readonly gestorId: GestorId,
    readonly nombre: NombreEstacion,
    readonly capacidad: Capacidad,
    readonly coordenadas: Coordenadas,
    readonly alta: Date,
    id?: UniqueEntityID,
  ) {
    super(id);
  }

  // Alta de una estación nueva: cada VO valida su regla y el agregado
  // devuelve el primer error que encuentre.
  static crear(datos: DatosEstacion): Result<Estacion, ErrorCrearEstacion> {
    const gestorId = GestorId.crear(datos.gestorId);
    if (!gestorId.ok) {
      return gestorId;
    }
    const nombre = NombreEstacion.crear(datos.nombre);
    if (!nombre.ok) {
      return nombre;
    }
    const capacidad = Capacidad.crear(datos.capacidad);
    if (!capacidad.ok) {
      return capacidad;
    }
    const coordenadas = Coordenadas.crear(datos.lat, datos.lon);
    if (!coordenadas.ok) {
      return coordenadas;
    }

    const estacion = new Estacion(
      gestorId.value,
      nombre.value,
      capacidad.value,
      coordenadas.value,
      new Date(),
    );
    estacion.addDomainEvent(
      new EstacionDadaDeAltaEvent(
        estacion.id.id,
        estacion.gestorId.valor,
        estacion.capacidad.valor,
      ),
    );
    return ok(estacion);
  }

  // Reconstrucción desde la persistencia: los VO ya están validados y no se
  // vuelve a emitir el evento.
  static reconstruir(
    id: string,
    gestorId: GestorId,
    nombre: NombreEstacion,
    capacidad: Capacidad,
    coordenadas: Coordenadas,
    alta: Date,
  ): Estacion {
    return new Estacion(
      gestorId,
      nombre,
      capacidad,
      coordenadas,
      alta,
      UniqueEntityID.create(id),
    );
  }
}
