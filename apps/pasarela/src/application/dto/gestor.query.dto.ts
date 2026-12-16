import { IsUUID } from 'class-validator';

// ?gestorId=<uuid> de las consultas. Provisional: saldrá del JWT.
export class GestorQueryDto {
  @IsUUID('4')
  gestorId!: string;
}
