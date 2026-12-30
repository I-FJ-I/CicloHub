import { randomUUID } from 'node:crypto';
import type { DomainEvent } from '@app/core';
import { ESTACIONES_EVENTOS } from '@app/messaging-contracts';
import type {
  EstacionAltaEvento,
  BicicletaAltaEvento,
} from '@app/messaging-contracts';
import { EstacionDadaDeAltaEvent } from '../../domain/events/eventos';
import { BicicletaDadaDeAltaEvent } from '../../domain/events/bicicleta-dada-de-alta.event';

export interface EventoIntegracion {
  nombre: string;
  payload: object;
}

// El evento de dominio es interno; el de integración es el contrato público.
export const aEventoIntegracion = (
  evento: DomainEvent,
): EventoIntegracion | null => {
  if (evento instanceof EstacionDadaDeAltaEvent) {
    const payload: EstacionAltaEvento = {
      eventoId: randomUUID(),
      ocurridoEn: evento.occurredOn.toISOString(),
      estacionId: evento.estacionId,
      gestorId: evento.gestorId,
      capacidad: evento.capacidad,
    };
    return { nombre: ESTACIONES_EVENTOS.ESTACION_ALTA, payload };
  }

  if (evento instanceof BicicletaDadaDeAltaEvent) {
    const payload: BicicletaAltaEvento = {
      eventoId: randomUUID(),
      ocurridoEn: evento.occurredOn.toISOString(),
      gestorId: evento.gestorId,
      bicicletaId: evento.bicicletaId,
      estacionId: evento.estacionId,
      codigo: evento.codigo,
    };
    return { nombre: ESTACIONES_EVENTOS.BICICLETA_ALTA, payload };
  }

  return null;
};
