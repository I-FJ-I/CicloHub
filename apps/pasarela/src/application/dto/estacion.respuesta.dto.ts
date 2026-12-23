import type { EstacionContrato } from '@app/messaging-contracts';

// Estación que devuelven el alta, el listado y el detalle
export class EstacionRespuestaDto implements EstacionContrato {
  /**
   * Identificador de la estación (UUID v4)
   * @example '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d'
   */
  id!: string;

  /**
   * Gestor (municipio o empresa) dueño de la estación (UUID v4)
   * @example '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b'
   */
  gestorId!: string;

  /** @example 'Plaza Circular' */
  nombre!: string;

  /**
   * Número de anclajes
   * @example 20
   */
  capacidad!: number;

  /** @example 37.99 */
  lat!: number;

  /** @example -1.13 */
  lon!: number;
}
