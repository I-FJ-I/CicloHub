import { Injectable } from '@nestjs/common';
import { err, ok, Result } from '@app/core';
import {
  ErrorAltaEstacion,
  LimitePlanAlcanzadoError,
} from '../../domain/errores';
import { DatosEstacion, Estacion } from '../../domain/aggregates/estacion';
import {
  LIMITE_ESTACIONES_PLAN_BASICO,
  Plan,
  PoliticaPlan,
} from '../../domain/plan';
import { EstacionRepository } from '../../domain/repositories/estacion.repository';

export interface AltaEstacionCmd extends DatosEstacion {
  plan: Plan;
}

// Puerto de entrada
export abstract class IServicioEstaciones {
  abstract altaEstacion(
    cmd: AltaEstacionCmd,
  ): Promise<Result<Estacion, ErrorAltaEstacion>>;
}

@Injectable()
export class EstacionesService implements IServicioEstaciones {
  constructor(private readonly repositorio: EstacionRepository) {}

  async altaEstacion(
    cmd: AltaEstacionCmd,
  ): Promise<Result<Estacion, ErrorAltaEstacion>> {
    const estacion = Estacion.crear(cmd);
    if (!estacion.ok) {
      return estacion;
    }

    const actuales = await this.repositorio.contarPorGestor(cmd.gestorId);
    if (!PoliticaPlan.permiteNuevaEstacion(cmd.plan, actuales)) {
      return err(
        new LimitePlanAlcanzadoError(cmd.plan, LIMITE_ESTACIONES_PLAN_BASICO),
      );
    }

    await this.repositorio.guardar(estacion.value);
    return ok(estacion.value);
  }
}
