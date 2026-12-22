import { IsIn, IsInt, IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { PLANES } from '@app/messaging-contracts';
import type {
  DarDeAltaEstacionComando,
  PlanContrato,
} from '@app/messaging-contracts';

export class AltaEstacionDto implements DarDeAltaEstacionComando {
  /**
   * Gestor que da de alta la estación (UUID v4). Provisional: saldrá del JWT.
   * @example '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b'
   */
  @IsString()
  @IsNotEmpty()
  gestorId!: string;

  /**
   * Plan contratado: fija el número máximo de estaciones
   * @example 'BASICO'
   */
  @IsIn(PLANES)
  plan!: PlanContrato;

  /** @example 'Plaza Circular' */
  @IsString()
  @IsNotEmpty()
  nombre!: string;

  /**
   * Número de anclajes (entero positivo)
   * @example 20
   */
  @IsInt()
  capacidad!: number;

  /**
   * Latitud, entre -90 y 90
   * @example 37.99
   */
  @IsNumber()
  lat!: number;

  /**
   * Longitud, entre -180 y 180
   * @example -1.13
   */
  @IsNumber()
  lon!: number;
}
