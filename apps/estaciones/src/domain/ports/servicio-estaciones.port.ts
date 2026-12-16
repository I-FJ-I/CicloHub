import type { Result } from '@app/core';
import type { DatosEstacion, Estacion } from '../../domain/aggregates/estacion';
import type {
  ErrorAltaEstacion,
  ErrorListarEstaciones,
  ErrorObtenerEstacion,
} from '../../domain/errores';
import type { Plan } from '../../domain/plan';

export interface AltaEstacionCmd extends DatosEstacion {
  plan: Plan;
}

// Consultas: llegan en primitivos y el servicio las convierte en VO
export interface ListarEstacionesQry {
  gestorId: string;
}

export interface ObtenerEstacionQry {
  gestorId: string;
  id: string;
}

// Puerto de entrada
export abstract class IServicioEstaciones {
  abstract altaEstacion(
    cmd: AltaEstacionCmd,
  ): Promise<Result<Estacion, ErrorAltaEstacion>>;

  abstract listarEstaciones(
    qry: ListarEstacionesQry,
  ): Promise<Result<Estacion[], ErrorListarEstaciones>>;

  abstract obtenerEstacion(
    qry: ObtenerEstacionQry,
  ): Promise<Result<Estacion, ErrorObtenerEstacion>>;
}
