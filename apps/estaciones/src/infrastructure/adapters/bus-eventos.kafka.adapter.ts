import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import type { ClientKafkaProxy } from '@nestjs/microservices';
import { lastValueFrom } from 'rxjs';
import { BusEventosPort } from '../../domain/ports/bus-eventos.port';
import { EVENTOS_CLIENT } from '../config/tokens';

@Injectable()
export class KafkaEventBus extends BusEventosPort implements OnModuleInit {
  constructor(
    @Inject(EVENTOS_CLIENT) private readonly client: ClientKafkaProxy,
  ) {
    super();
  }

  async onModuleInit(): Promise<void> {
    await this.client.connect();
  }

  // emit = evento (sin respuesta). lastValueFrom espera a que Kafka confirme la
  // escritura (kafkajs usa acks = -1 por defecto)
  async publish(eventName: string, payload: object): Promise<void> {
    await lastValueFrom(this.client.emit(eventName, payload));
  }
}
