import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import type { EstadoSalud } from '@app/messaging-contracts';
import { EstacionesPort } from '../../domain/ports/estaciones.port';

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
}
