import type { DisponibilidadContrato } from '@app/messaging-contracts';

// Modelo de lectura en Redis que mantiene la app proyectores (CQRS)
export class DisponibilidadRespuestaDto implements DisponibilidadContrato {
  /**
   * Bicis ancladas ahora mismo
   * @example 0
   */
  bicis!: number;

  /**
   * Anclajes libres
   * @example 20
   */
  libres!: number;

  /** @example 'ABIERTA' */
  estado!: string;
}
