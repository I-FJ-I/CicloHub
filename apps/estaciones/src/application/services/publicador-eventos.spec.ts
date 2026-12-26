import { AggregateRoot } from '@app/core';
import type { DomainEvent } from '@app/core';
import { Logger } from '@nestjs/common';
import { EstacionDadaDeAltaEvent } from '../../domain/events/eventos';
import { PublicadorEventos } from './publicador-eventos';

const ESTACION = '0b6f3a3e-6b8e-4f8b-9d1a-2f3c4d5e6f70';
const GESTOR = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';

class AgregadoFalso extends AggregateRoot {
  constructor(eventos: DomainEvent[]) {
    super();
    eventos.forEach((e) => this.addDomainEvent(e));
  }
}

describe('PublicadorEventos', () => {
  const alta = () => new EstacionDadaDeAltaEvent(ESTACION, GESTOR, 20);

  it('publica los eventos con contrato público y descarta los demás', async () => {
    const publish = jest.fn().mockResolvedValue(undefined);
    const agregado = new AgregadoFalso([alta(), { occurredOn: new Date() }]);

    await new PublicadorEventos({ publish }).publicar(agregado);

    expect(publish).toHaveBeenCalledTimes(1);
    expect(publish).toHaveBeenCalledWith(
      'estaciones.estacion.creada',
      expect.objectContaining({ estacionId: ESTACION }),
    );
    expect(agregado.pullDomainEvents()).toHaveLength(0);
  });

  it('si el bus falla, lo registra y no lanza', async () => {
    const registro = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => {});
    const publish = jest.fn().mockRejectedValue(new Error('kafka caído'));
    const agregado = new AgregadoFalso([alta()]);

    await new PublicadorEventos({ publish }).publicar(agregado);

    expect(registro).toHaveBeenCalledWith(
      expect.stringContaining(agregado.id.id),
      expect.any(Error),
    );
    registro.mockRestore();
  });
});
