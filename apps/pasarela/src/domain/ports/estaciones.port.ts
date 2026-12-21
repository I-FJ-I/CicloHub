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
} from '@app/messaging-contracts';

// Operaciones que la pasarela necesita del microservicio estaciones.
export abstract class EstacionesPort {
  abstract salud(): Promise<EstadoSalud>;

  abstract alta(
    peticion: DarDeAltaEstacionComando,
  ): Promise<AltaEstacionRespuesta>;

  abstract listar(
    consulta: ListarEstacionesConsulta,
  ): Promise<ListarEstacionesRespuesta>;

  abstract obtener(
    consulta: ObtenerEstacionConsulta,
  ): Promise<ObtenerEstacionRespuesta>;

  abstract disponibilidad(
    consulta: ObtenerDisponibilidadConsulta,
  ): Promise<ObtenerDisponibilidadRespuesta>;
}
