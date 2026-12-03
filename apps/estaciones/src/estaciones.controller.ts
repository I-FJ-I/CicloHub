import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { ESTACIONES_PATTERNS } from '@app/messaging-contracts';
import type { EstadoSalud } from '@app/messaging-contracts';

@Controller()
export class EstacionesController {
  @MessagePattern(ESTACIONES_PATTERNS.HEALTH)
  health(): EstadoSalud {
    return { status: 'UP', servicio: 'estaciones' };
  }
}
