import type { Result } from '@app/core';
import type { Bicicleta, DatosBicicleta } from '../aggregates/bicicleta';
import type {
  ErrorAltaBicicleta,
  ErrorObtenerBicicleta,
  ErrorObtenerEstacion,
} from '../errores';
import type { Plan } from '../plan';

export interface AltaBicicletaCmd extends DatosBicicleta {
  plan: Plan;
}

// Consultas: llegan en primitivos y el servicio las convierte en VO
export interface ListarBicicletasQry {
  gestorId: string;
  estacionId: string;
}

export interface ObtenerBicicletaQry {
  gestorId: string;
  id: string;
}

// Puerto de entrada
export abstract class IServicioBicicletas {
  abstract altaBicicleta(
    cmd: AltaBicicletaCmd,
  ): Promise<Result<Bicicleta, ErrorAltaBicicleta>>;

  abstract listarPorEstacion(
    qry: ListarBicicletasQry,
  ): Promise<Result<Bicicleta[], ErrorObtenerEstacion>>;

  abstract obtenerBicicleta(
    qry: ObtenerBicicletaQry,
  ): Promise<Result<Bicicleta, ErrorObtenerBicicleta>>;
}
