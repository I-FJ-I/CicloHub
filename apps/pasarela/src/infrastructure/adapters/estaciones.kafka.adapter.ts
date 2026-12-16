import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import type { ClientKafkaProxy } from '@nestjs/microservices';
import { lastValueFrom, timeout } from 'rxjs';
import { ESTACIONES_PATTERNS } from '@app/messaging-contracts';
import type {
  EstadoSalud,
  AltaEstacionPeticion,
  AltaEstacionRespuesta,
} from '@app/messaging-contracts';
import { ESTACIONES_CLIENT } from '../config/tokens';
import { EstacionesPort } from '../../domain/ports/estaciones.port';

const TIEMPO_MAXIMO_MS = 3000;

@Injectable()
export class EstacionesKafkaAdapter
  extends EstacionesPort
  implements OnModuleInit
{
  constructor(
    @Inject(ESTACIONES_CLIENT) private readonly client: ClientKafkaProxy,
  ) {
    super();
  }

  // Petición-respuesta en Kafka: antes de conectar hay que suscribirse
  // a los topics de respuesta (<patrón>.reply).
  async onModuleInit(): Promise<void> {
    Object.values(ESTACIONES_PATTERNS).forEach((patron) =>
      this.client.subscribeToResponseOf(patron),
    );
    await this.client.connect();
  }

  salud(): Promise<EstadoSalud> {
    return lastValueFrom(
      this.client
        .send<EstadoSalud>(ESTACIONES_PATTERNS.HEALTH, {})
        .pipe(timeout(TIEMPO_MAXIMO_MS)),
    );
  }

  alta(peticion: AltaEstacionPeticion): Promise<AltaEstacionRespuesta> {
    return lastValueFrom(
      this.client
        .send<AltaEstacionRespuesta>(ESTACIONES_PATTERNS.ALTA, peticion)
        .pipe(timeout(TIEMPO_MAXIMO_MS)),
    );
  }
}
