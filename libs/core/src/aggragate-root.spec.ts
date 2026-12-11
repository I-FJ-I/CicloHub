import { AggregateRoot } from './aggregate-root.base';
import { DomainEvent } from './domain-event';

class EventoPrueba implements DomainEvent {
  readonly occurredOn = new Date();
}

class AgregadoPrueba extends AggregateRoot {
  static crear(): AgregadoPrueba {
    const agregado = new AgregadoPrueba();
    agregado.addDomainEvent(new EventoPrueba());
    return agregado;
  }
}

describe('AggregateRoot', () => {
  it('pullDomainEvents devuelve los eventos y los vacía', () => {
    const agregado = AgregadoPrueba.crear();

    expect(agregado.pullDomainEvents()).toHaveLength(1);
    expect(agregado.pullDomainEvents()).toHaveLength(0);
  });
});
