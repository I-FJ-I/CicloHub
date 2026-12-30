import type { BicicletaContrato } from '@app/messaging-contracts';

// Bicicleta que devuelven el alta, el listado y el detalle
export class BicicletaRespuestaDto implements BicicletaContrato {
  /**
   * Identificador de la bicicleta (UUID v4)
   * @example '5c7d9e1f-2a3b-4c4d-8e5f-6a7b8c9d0e1f'
   */
  id!: string;

  /**
   * Gestor dueño de la bicicleta (UUID v4)
   * @example '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b'
   */
  gestorId!: string;

  /** @example 'MU-001' */
  codigo!: string;

  /** @example 'Urbana 3' */
  modelo!: string;

  /** @example 'DISPONIBLE' */
  estado!: string;

  /**
   * Estación en la que está
   * @example '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d'
   */
  estacionId!: string;

  /**
   * Fecha de alta (ISO 8601)
   * @example '2026-12-26T10:00:00.000Z'
   */
  alta!: string;
}
