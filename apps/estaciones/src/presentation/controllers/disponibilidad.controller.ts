import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { ESTACIONES_PATTERNS } from '@app/messaging-contracts';
import type {
  ObtenerDisponibilidadConsulta,
  ObtenerDisponibilidadRespuesta,
} from '@app/messaging-contracts';
import { ServicioDisponibilidad } from '../../application/services/servicio-disponibilidad';

@Controller()
export class DisponibilidadController {
  constructor(private readonly servicio: ServicioDisponibilidad) {}

  @MessagePattern(ESTACIONES_PATTERNS.DISPONIBILIDAD)
  async obtener(
    @Payload() consulta: ObtenerDisponibilidadConsulta,
  ): Promise<ObtenerDisponibilidadRespuesta> {
    const resultado = await this.servicio.obtenerDisponibilidad(consulta);

    if (!resultado.ok) {
      const { codigo, mensaje } = resultado.error;
      return { ok: false, error: { codigo, mensaje } };
    }
    return { ok: true, disponibilidad: resultado.value };
  }
}
