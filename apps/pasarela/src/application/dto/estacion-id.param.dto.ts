import { IsUUID } from 'class-validator';

// :id de GET /estaciones/:id
export class EstacionIdParamDto {
  @IsUUID('4')
  id!: string;
}
