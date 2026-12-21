import { KafkaRetriableException } from '@nestjs/microservices';
import type { EstacionCreadaEvento } from '@app/messaging-contracts';
import { ProyectorDisponibilidad } from '../../application/services/proyector-disponibilidad';
import { EventosEstacionesController } from './eventos-estaciones.controller';

const evento: EstacionCreadaEvento = {
  eventoId: '5c0e7a1e-2b3c-4d5e-8f90-a1b2c3d4e5f6',
  ocurridoEn: '2026-12-17T10:00:00.000Z',
  estacionId: '0b6f3a3e-6b8e-4f8b-9d1a-2f3c4d5e6f70',
  gestorId: '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b',
  capacidad: 20,
};

describe('EventosEstacionesController', () => {
  const crear = (estacionCreada: jest.Mock) =>
    new EventosEstacionesController({
      estacionCreada,
    } as unknown as ProyectorDisponibilidad);

  it('estaciones.estacion.creada: delega en el proyector', async () => {
    const estacionCreada = jest.fn().mockResolvedValue(undefined);

    await crear(estacionCreada).estacionCreada(evento);

    expect(estacionCreada).toHaveBeenCalledWith(evento);
  });

  it('si el proyector falla, lanza KafkaRetriableException para que Kafka reintente', async () => {
    const estacionCreada = jest
      .fn()
      .mockRejectedValue(new Error('redis caído'));

    await expect(
      crear(estacionCreada).estacionCreada(evento),
    ).rejects.toBeInstanceOf(KafkaRetriableException);
  });
});
