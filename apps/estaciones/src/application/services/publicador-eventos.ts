import { Injectable, Logger } from '@nestjs/common';
import type { AggregateRoot } from '@app/core';
import { BusEventosPort } from '../../domain/ports/bus-eventos.port';
import { aEventoIntegracion, EventoIntegracion } from './eventos-integracion';

// Publica los eventos de un agregado que ya está guardado.
@Injectable()
export class PublicadorEventos {
  private readonly logger = new Logger(PublicadorEventos.name);

  constructor(private readonly busEventos: BusEventosPort) {}

  // Sin outbox: si Kafka falla aquí, el agregado ya está guardado y el evento
  // se pierde. Se registra y se acepta hasta el issue del outbox (arquitectura D6).
  async publicar(agregado: AggregateRoot): Promise<void> {
    const eventos = agregado
      .pullDomainEvents()
      .map(aEventoIntegracion)
      .filter((e): e is EventoIntegracion => e !== null);
    try {
      await Promise.all(
        eventos.map((e) => this.busEventos.publish(e.nombre, e.payload)),
      );
    } catch (error) {
      this.logger.error(
        `No se pudieron publicar los eventos de ${agregado.id.id}`,
        error,
      );
    }
  }
}
