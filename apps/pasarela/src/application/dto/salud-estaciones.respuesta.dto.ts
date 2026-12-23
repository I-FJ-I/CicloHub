import type { EstadoSalud } from '@app/messaging-contracts';

// GET /estaciones/health
export class SaludEstacionesDto implements EstadoSalud {
  /** @example 'UP' */
  status!: 'UP';

  /** @example 'estaciones' */
  servicio!: string;
}
