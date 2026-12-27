import { Controller } from '@nestjs/common';
import { ProyectorDisponibilidad } from '../../application/services/proyector-disponibilidad';
import {
  EventPattern,
  KafkaRetriableException,
  Payload,
} from '@nestjs/microservices';
import { ESTACIONES_EVENTOS } from '@app/messaging-contracts';
import type { EstacionAltaEvento } from '@app/messaging-contracts';

@Controller()
export class EventosEstacionesController {
  constructor(private readonly proyector: ProyectorDisponibilidad) {}

  // Evento: sin respuesta. Si Redis falla, se relanza como reintentable
  // para que Kafka lo vuelva a entregar.
  @EventPattern(ESTACIONES_EVENTOS.ESTACION_ALTA)
  async estacionAlta(@Payload() evento: EstacionAltaEvento): Promise<void> {
    try {
      await this.proyector.estacionAlta(evento);
    } catch (error) {
      throw new KafkaRetriableException(String(error));
    }
  }
}
