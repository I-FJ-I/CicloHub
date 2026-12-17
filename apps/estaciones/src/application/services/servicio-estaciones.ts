import { Injectable, Logger } from '@nestjs/common';
import { err, ok, Result } from '@app/core';
import {
  ErrorAltaEstacion,
  ErrorListarEstaciones,
  ErrorObtenerEstacion,
  EstacionNoEncontradaError,
  LimitePlanAlcanzadoError,
} from '../../domain/errores';
import { Estacion } from '../../domain/aggregates/estacion';
import { LIMITE_ESTACIONES_PLAN_BASICO, PoliticaPlan } from '../../domain/plan';
import { EstacionRepository } from '../../domain/repositories/estacion.repository';
import { EstacionId } from '../../domain/value-objects/estacion-id';
import { GestorId } from '../../domain/value-objects/gestor-id';
import {
  AltaEstacionCmd,
  IServicioEstaciones,
  ListarEstacionesQry,
  ObtenerEstacionQry,
} from '../../domain/ports/servicio-estaciones.port';
import { BusEventosPort } from '../../domain/ports/bus-eventos.port';
import { EventoIntegracion, aEventoIntegracion } from './eventos-integracion';

@Injectable()
export class EstacionesService implements IServicioEstaciones {
  private readonly logger = new Logger(EstacionesService.name);

  constructor(
    private readonly repositorio: EstacionRepository,
    private readonly busEventos: BusEventosPort,
  ) {}

  async altaEstacion(
    cmd: AltaEstacionCmd,
  ): Promise<Result<Estacion, ErrorAltaEstacion>> {
    const estacion = Estacion.crear(cmd);
    if (!estacion.ok) {
      return estacion;
    }

    const actuales = await this.repositorio.contarPorGestor(
      estacion.value.gestorId,
    );
    if (!PoliticaPlan.permiteNuevaEstacion(cmd.plan, actuales)) {
      return err(
        new LimitePlanAlcanzadoError(cmd.plan, LIMITE_ESTACIONES_PLAN_BASICO),
      );
    }

    await this.repositorio.guardar(estacion.value);
    await this.publicarEventos(estacion.value);
    return ok(estacion.value);
  }

  async listarEstaciones(
    qry: ListarEstacionesQry,
  ): Promise<Result<Estacion[], ErrorListarEstaciones>> {
    const gestorId = GestorId.crear(qry.gestorId);
    if (!gestorId.ok) {
      return gestorId;
    }
    return ok(await this.repositorio.listarPorGestor(gestorId.value));
  }

  async obtenerEstacion(
    qry: ObtenerEstacionQry,
  ): Promise<Result<Estacion, ErrorObtenerEstacion>> {
    const gestorId = GestorId.crear(qry.gestorId);
    if (!gestorId.ok) {
      return gestorId;
    }
    const id = EstacionId.crear(qry.id);
    if (!id.ok) {
      return id;
    }

    const estacion = await this.repositorio.buscarPorId(
      gestorId.value,
      id.value,
    );
    if (estacion === null) {
      return err(new EstacionNoEncontradaError(id.value.valor));
    }
    return ok(estacion);
  }

  // Sin outbox: si Kafka falla aquí, la estación ya está guardada y el evento
  // se pierde. Se registra y se acepta hasta el issue del outbox (arquitectura D6).
  private async publicarEventos(estacion: Estacion): Promise<void> {
    const eventos = estacion
      .pullDomainEvents()
      .map(aEventoIntegracion)
      .filter((e): e is EventoIntegracion => e !== null);
    try {
      await Promise.all(
        eventos.map((e) => this.busEventos.publish(e.nombre, e.payload)),
      );
    } catch (error) {
      this.logger.error(
        `No se pudo publicar el alta de ${estacion.id.id}`,
        error,
      );
    }
  }
}
