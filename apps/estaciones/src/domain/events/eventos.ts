import { DomainEvent } from '@app/core';

export class EstacionDadaDeAltaEvent implements DomainEvent {
  readonly occurredOn = new Date();

  constructor(
    readonly estacionId: string,
    readonly gestorId: string,
    readonly capacidad: number,
  ) {}
}
