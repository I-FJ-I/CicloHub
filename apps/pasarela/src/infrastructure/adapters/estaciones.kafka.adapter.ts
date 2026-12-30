import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import type { ClientKafkaProxy } from '@nestjs/microservices';
import { lastValueFrom, timeout } from 'rxjs';
import { ESTACIONES_PATTERNS } from '@app/messaging-contracts';
import type {
  EstadoSalud,
  DarDeAltaEstacionComando,
  AltaEstacionRespuesta,
  ListarEstacionesConsulta,
  ListarEstacionesRespuesta,
  ObtenerEstacionConsulta,
  ObtenerEstacionRespuesta,
  ObtenerDisponibilidadConsulta,
  ObtenerDisponibilidadRespuesta,
  DarDeAltaBicicletaComando,
  BicicletaRespuesta,
  ListarBicicletasConsulta,
  ListarBicicletasRespuesta,
  ObtenerBicicletaConsulta,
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
    return this.enviar<EstadoSalud>(ESTACIONES_PATTERNS.HEALTH, {});
  }

  alta(peticion: DarDeAltaEstacionComando): Promise<AltaEstacionRespuesta> {
    return this.enviar<AltaEstacionRespuesta>(
      ESTACIONES_PATTERNS.ALTA,
      peticion,
    );
  }

  listar(
    consulta: ListarEstacionesConsulta,
  ): Promise<ListarEstacionesRespuesta> {
    return this.enviar<ListarEstacionesRespuesta>(
      ESTACIONES_PATTERNS.LISTAR,
      consulta,
    );
  }

  obtener(
    consulta: ObtenerEstacionConsulta,
  ): Promise<ObtenerEstacionRespuesta> {
    return this.enviar<ObtenerEstacionRespuesta>(
      ESTACIONES_PATTERNS.OBTENER,
      consulta,
    );
  }

  disponibilidad(
    consulta: ObtenerDisponibilidadConsulta,
  ): Promise<ObtenerDisponibilidadRespuesta> {
    return this.enviar<ObtenerDisponibilidadRespuesta>(
      ESTACIONES_PATTERNS.DISPONIBILIDAD,
      consulta,
    );
  }

  altaBicicleta(
    comando: DarDeAltaBicicletaComando,
  ): Promise<BicicletaRespuesta> {
    return this.enviar<BicicletaRespuesta>(
      ESTACIONES_PATTERNS.ALTA_BICICLETA,
      comando,
    );
  }

  listarBicicletas(
    consulta: ListarBicicletasConsulta,
  ): Promise<ListarBicicletasRespuesta> {
    return this.enviar<ListarBicicletasRespuesta>(
      ESTACIONES_PATTERNS.LISTAR_BICICLETAS,
      consulta,
    );
  }

  obtenerBicicleta(
    consulta: ObtenerBicicletaConsulta,
  ): Promise<BicicletaRespuesta> {
    return this.enviar<BicicletaRespuesta>(
      ESTACIONES_PATTERNS.OBTENER_BICICLETA,
      consulta,
    );
  }

  // Envía y espera la respuesta como mucho TIEMPO_MAXIMO_MS
  private enviar<T>(patron: string, datos: object): Promise<T> {
    return lastValueFrom(
      this.client.send<T>(patron, datos).pipe(timeout(TIEMPO_MAXIMO_MS)),
    );
  }
}
