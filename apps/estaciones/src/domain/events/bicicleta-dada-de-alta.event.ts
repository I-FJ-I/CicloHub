import { DomainEvent } from '@app/core';

export class BicicletaDadaDeAltaEvent implements DomainEvent {
  readonly occurredOn = new Date();

  constructor(
    readonly bicicletaId: string,
    readonly gestorId: string,
    readonly estacionId: string,
    readonly codigo: string,
  ) {}
}
