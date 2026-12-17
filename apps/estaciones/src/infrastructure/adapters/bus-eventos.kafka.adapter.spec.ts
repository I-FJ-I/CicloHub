import type { ClientKafkaProxy } from '@nestjs/microservices';
import { of, throwError } from 'rxjs';
import { KafkaEventBus } from './bus-eventos.kafka.adapter';

describe('KafkaEventBus', () => {
  it('onModuleInit conecta con Kafka', async () => {
    const connect = jest.fn().mockResolvedValue(undefined);
    const bus = new KafkaEventBus({ connect } as unknown as ClientKafkaProxy);

    await bus.onModuleInit();

    expect(connect).toHaveBeenCalled();
  });

  it('publish emite el evento con su nombre y sus datos', async () => {
    const emit = jest.fn().mockReturnValue(of(undefined));
    const bus = new KafkaEventBus({ emit } as unknown as ClientKafkaProxy);
    const payload = { estacionId: 'e-1' };

    await bus.publish('estaciones.estacion.creada', payload);

    expect(emit).toHaveBeenCalledWith('estaciones.estacion.creada', payload);
  });

  it('publish falla si Kafka no confirma la escritura', async () => {
    const emit = jest
      .fn()
      .mockReturnValue(throwError(() => new Error('kafka caído')));
    const bus = new KafkaEventBus({ emit } as unknown as ClientKafkaProxy);

    await expect(bus.publish('estaciones.estacion.creada', {})).rejects.toThrow(
      'kafka caído',
    );
  });
});
