import { TransportistasRepository } from '../../domain/repositories/transportistas.repository';
import { Email } from '../../domain/value-objects/email';
import { NuevoTransportista, Transportista } from '../../domain/transportista';

// Adaptador en memoria: solo sirve para tests.
export class TransportistasMemoryRepository extends TransportistasRepository {
  readonly filas: Transportista[] = [];

  // Utilizado para simular el id autoincremental.
  private siguienteId = 1;

  buscarPorEmail(email: Email): Promise<Transportista | null> {
    const fila = this.filas.find((f) => f.email.equals(email));
    return Promise.resolve(fila ?? null);
  }

  guardar(transportista: NuevoTransportista): Promise<Transportista> {
    const guardado = { ...transportista, id: this.siguienteId };
    this.siguienteId += 1;
    this.filas.push(guardado);
    return Promise.resolve(guardado);
  }
}
