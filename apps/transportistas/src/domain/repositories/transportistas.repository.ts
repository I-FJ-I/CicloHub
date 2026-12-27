import { Email } from '../value-objects/email';
import { NuevoTransportista, Transportista } from '../transportista';

// Puerto de salida. Clase abstracta para poder usarla como token de
// inyección en NestJS.
export abstract class TransportistasRepository {
  // Devuelve null si no hay ningún transportista con ese email.
  abstract buscarPorEmail(email: Email): Promise<Transportista | null>;
  // Guarda y devuelve el transportista con el id que se le ha asignado.
  abstract guardar(transportista: NuevoTransportista): Promise<Transportista>;
}
