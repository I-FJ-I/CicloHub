import {
  BadRequestException,
  ConflictException,
  Controller,
  Get,
  Post,
  ServiceUnavailableException,
  Body,
} from '@nestjs/common';
import {
  type EstadoSalud,
  type EstacionCreada,
  CODIGO_LIMITE_PLAN,
} from '@app/messaging-contracts';
import { EstacionesPort } from '../../domain/ports/estaciones.port';
import { AltaEstacionDto } from '../../application/dto/alta-estacion.dto';

@Controller('estaciones')
export class EstacionesController {
  constructor(private readonly estaciones: EstacionesPort) {}

  @Get('health')
  async health(): Promise<EstadoSalud> {
    try {
      return await this.estaciones.salud();
    } catch {
      throw new ServiceUnavailableException('estaciones no responde');
    }
  }

  @Post()
  async alta(@Body() dto: AltaEstacionDto): Promise<EstacionCreada> {
    const respuesta = await this.estaciones.alta(dto).catch(() => {
      throw new ServiceUnavailableException('estaciones no responde');
    });

    if (respuesta.ok) {
      return respuesta.estacion;
    }

    if (respuesta.error.codigo === CODIGO_LIMITE_PLAN) {
      throw new ConflictException(respuesta.error.mensaje);
    }

    throw new BadRequestException(respuesta.error.mensaje);
  }
}
