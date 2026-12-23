import { ApiProperty } from '@nestjs/swagger';

// Cuerpo de error estándar de NestJS (HttpException y ValidationPipe)
export class ErrorHttpDto {
  /** @example 404 */
  statusCode!: number;

  // string | string[]: el plugin no sabe documentar la unión, se indica a mano
  @ApiProperty({
    description:
      'Mensaje de estaciones o, en un 400 del ValidationPipe, la lista de errores de validación',
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
    example: 'No existe la estación 9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d',
  })
  message!: string | string[];

  /** @example 'Not Found' */
  error!: string;
}
