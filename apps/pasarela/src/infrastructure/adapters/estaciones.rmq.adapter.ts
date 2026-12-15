import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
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
export class EstacionesRmqAdapter extends EstacionesPort {
  constructor(@Inject(ESTACIONES_CLIENT) private readonly client: ClientProxy) {
    super();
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
