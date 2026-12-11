import type { EstadoSalud } from '@app/messaging-contracts';

// Operaciones que la pasarela necesita del microservicio estaciones.
export abstract class EstacionesPort {
  abstract salud(): Promise<EstadoSalud>;
}
