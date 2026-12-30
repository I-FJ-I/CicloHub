import { IsUUID } from 'class-validator';

// :id de GET /bicicletas/:id
export class BicicletaIdParamDto {
  /**
   * Identificador de la bicicleta (UUID v4)
   * @example '5c7d9e1f-2a3b-4c4d-8e5f-6a7b8c9d0e1f'
   */
  @IsUUID('4')
  id!: string;
}
