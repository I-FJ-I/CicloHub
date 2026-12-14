import type { Result } from '@app/core';
import type { DatosEstacion, Estacion } from '../../domain/aggregates/estacion';
import type { ErrorAltaEstacion } from '../../domain/errores';
import type { Plan } from '../../domain/plan';

export interface AltaEstacionCmd extends DatosEstacion {
  plan: Plan;
}

// Puerto de entrada
export abstract class IServicioEstaciones {
  abstract altaEstacion(
    cmd: AltaEstacionCmd,
  ): Promise<Result<Estacion, ErrorAltaEstacion>>;
}
