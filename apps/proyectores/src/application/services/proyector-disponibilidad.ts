import { Injectable } from '@nestjs/common';
import { DisponibilidadRepository } from '../../domain/ports/disponibilidad.repository';
import { EstacionAltaEvento } from '@app/messaging-contracts';

@Injectable()
export class ProyectorDisponibilidad {
  constructor(private readonly disponibilidad: DisponibilidadRepository) {}

  estacionAlta(evento: EstacionAltaEvento): Promise<void> {
    return this.disponibilidad.inicializar({
      gestorId: evento.gestorId,
      estacionId: evento.estacionId,
      capacidad: evento.capacidad,
    });
  }
}
