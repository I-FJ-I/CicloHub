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

  abstract altaBicicleta(
    comando: DarDeAltaBicicletaComando,
  ): Promise<BicicletaRespuesta>;

  abstract listarBicicletas(
    consulta: ListarBicicletasConsulta,
  ): Promise<ListarBicicletasRespuesta>;

  abstract obtenerBicicleta(
    consulta: ObtenerBicicletaConsulta,
  ): Promise<BicicletaRespuesta>;
}
