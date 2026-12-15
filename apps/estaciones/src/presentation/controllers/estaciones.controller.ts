import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { ESTACIONES_PATTERNS } from '@app/messaging-contracts';
import type {
  EstadoSalud,
  AltaEstacionPeticion,
  AltaEstacionRespuesta,
} from '@app/messaging-contracts';

import { IServicioEstaciones } from '../../domain/ports/servicio-estaciones.port';

@Controller()
export class EstacionesController {
  constructor(private readonly servicioEstaciones: IServicioEstaciones) {}

  @MessagePattern(ESTACIONES_PATTERNS.HEALTH)
  health(): EstadoSalud {
    return { status: 'UP', servicio: 'estaciones' };
  }

  @MessagePattern(ESTACIONES_PATTERNS.ALTA)
  async alta(
    @Payload() peticion: AltaEstacionPeticion,
  ): Promise<AltaEstacionRespuesta> {
    const resultado = await this.servicioEstaciones.altaEstacion(peticion);

    if (!resultado.ok) {
      const { codigo, mensaje } = resultado.error;
      return { ok: false, error: { codigo, mensaje } };
    }

    const estacion = resultado.value;
    return {
      ok: true,
      estacion: {
        id: estacion.id.id,
        gestorId: estacion.gestorId.valor,
        nombre: estacion.nombre.valor,
        capacidad: estacion.capacidad.valor,
        lat: estacion.coordenadas.lat,
        lon: estacion.coordenadas.lon,
      },
    };
  }
}
