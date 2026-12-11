import { DomainEvent } from './domain-event';
import { Entity, UniqueEntityID } from './entity.base';

export abstract class AggregateRoot extends Entity {
  private domainEvents: DomainEvent[] = [];

  protected constructor(id?: UniqueEntityID) {
    super(id);
  }

  protected addDomainEvent(event: DomainEvent): void {
    this.domainEvents.push(event);
  }

  public pullDomainEvents(): DomainEvent[] {
    const events = [...this.domainEvents];
    this.domainEvents = [];
    return events;
  }
}
