import { IsUUID } from 'class-validator';

// ?gestorId=<uuid> de las consultas. Provisional: saldrá del JWT.
export class GestorQueryDto {
  /**
   * Gestor que consulta (UUID v4). Provisional: saldrá del JWT.
   * @example '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b'
   */
  @IsUUID('4')
  gestorId!: string;
}
