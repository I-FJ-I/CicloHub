import type {
  EstadoSalud,
  AltaEstacionPeticion,
  AltaEstacionRespuesta,
  ListarEstacionesConsulta,
  ListarEstacionesRespuesta,
  ObtenerEstacionConsulta,
  ObtenerEstacionRespuesta,
} from '@app/messaging-contracts';

// Operaciones que la pasarela necesita del microservicio estaciones.
export abstract class EstacionesPort {
  abstract salud(): Promise<EstadoSalud>;

  abstract alta(peticion: AltaEstacionPeticion): Promise<AltaEstacionRespuesta>;

  abstract listar(
    consulta: ListarEstacionesConsulta,
  ): Promise<ListarEstacionesRespuesta>;

  abstract obtener(
    consulta: ObtenerEstacionConsulta,
  ): Promise<ObtenerEstacionRespuesta>;
}
