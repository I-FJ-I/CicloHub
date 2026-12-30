import { IsIn, IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { PLANES } from '@app/messaging-contracts';
import type {
  DarDeAltaBicicletaComando,
  PlanContrato,
} from '@app/messaging-contracts';

export class AltaBicicletaDto implements DarDeAltaBicicletaComando {
  /**
   * Gestor que da de alta la bicicleta (UUID v4). Provisional: saldrá del JWT.
   * @example '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b'
   */
  @IsUUID('4')
  gestorId!: string;

  /**
   * Plan contratado. Solo se usa si el gestor aún no tiene límites guardados.
   * @example 'BASICO'
   */
  @IsIn(PLANES)
  plan!: PlanContrato;

  /**
   * Código único dentro del gestor: letras sin tilde, números y guiones, hasta
   * 20 caracteres. Se guarda en mayúsculas.
   * @example 'MU-001'
   */
  @IsString()
  @IsNotEmpty()
  codigo!: string;

  /**
   * Modelo, hasta 100 caracteres
   * @example 'Urbana 3'
   */
  @IsString()
  @IsNotEmpty()
  modelo!: string;

  /**
   * Estación en la que queda la bicicleta (UUID v4)
   * @example '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d'
   */
  @IsUUID('4')
  estacionId!: string;
}
