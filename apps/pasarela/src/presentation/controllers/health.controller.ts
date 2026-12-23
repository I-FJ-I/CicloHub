import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SaludPasarelaDto } from '../../application/dto/salud-pasarela.respuesta.dto';

@ApiTags('salud')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Salud de la pasarela' })
  @ApiOkResponse({ type: SaludPasarelaDto })
  check(): { status: string } {
    return { status: 'UP' };
  }
}
