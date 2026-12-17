import { randomUUID } from 'node:crypto';
import type { DomainEvent } from '@app/core';
import { ESTACIONES_EVENTOS } from '@app/messaging-contracts';
import type { EstacionCreadaEvento } from '@app/messaging-contracts';
import { EstacionDadaDeAltaEvent } from '../../domain/events/eventos';

export interface EventoIntegracion {
  nombre: string;
  payload: object;
}

// El evento de dominio es interno; el de integración es el contrato público.
export const aEventoIntegracion = (
  evento: DomainEvent,
): EventoIntegracion | null => {
  if (evento instanceof EstacionDadaDeAltaEvent) {
    const payload: EstacionCreadaEvento = {
      eventoId: randomUUID(),
      ocurridoEn: evento.occurredOn.toISOString(),
      estacionId: evento.estacionId,
      gestorId: evento.gestorId,
      capacidad: evento.capacidad,
    };
    return { nombre: ESTACIONES_EVENTOS.ESTACION_CREADA, payload };
  }
  return null;
};
