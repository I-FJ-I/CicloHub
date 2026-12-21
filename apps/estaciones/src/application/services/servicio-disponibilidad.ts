import { Injectable } from '@nestjs/common';
import { err, ok, Result } from '@app/core';
import {
  DisponibilidadNoCalculadaError,
  ErrorObtenerDisponibilidad,
} from '../../domain/errores';
import {
  Disponibilidad,
  DisponibilidadLectura,
} from '../../domain/ports/disponibilidad-lectura.port';
import {
  IServicioEstaciones,
  ObtenerEstacionQry,
} from '../../domain/ports/servicio-estaciones.port';

// Consulta (lado de lectura de CQRS): primero comprueba con el lado de escritura
// que la estación existe y es del gestor; después lee la disponibilidad de Redis.
@Injectable()
export class ServicioDisponibilidad {
  constructor(
    private readonly estaciones: IServicioEstaciones,
    private readonly disponibilidad: DisponibilidadLectura,
  ) {}

  async obtenerDisponibilidad(
    qry: ObtenerEstacionQry,
  ): Promise<Result<Disponibilidad, ErrorObtenerDisponibilidad>> {
    const estacion = await this.estaciones.obtenerEstacion(qry);
    if (!estacion.ok) {
      return estacion;
    }

    const disponibilidad = await this.disponibilidad.obtener(estacion.value);
    if (disponibilidad === null) {
      return err(new DisponibilidadNoCalculadaError(estacion.value.id.id));
    }
    return ok(disponibilidad);
  }
}
