import { IsUUID } from 'class-validator';

// :id de GET /estaciones/:id
export class EstacionIdParamDto {
  /**
   * Identificador de la estación (UUID v4)
   * @example '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d'
   */
  @IsUUID('4')
  id!: string;
}
