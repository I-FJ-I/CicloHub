import type { EstacionCreadaEvento } from '@app/messaging-contracts';
import {
  DisponibilidadInicial,
  DisponibilidadRepository,
} from '../../domain/ports/disponibilidad.repository';
import { ProyectorDisponibilidad } from './proyector-disponibilidad';

class DisponibilidadFalsa extends DisponibilidadRepository {
  inicializadas: DisponibilidadInicial[] = [];

  inicializar(datos: DisponibilidadInicial): Promise<void> {
    this.inicializadas.push(datos);
    return Promise.resolve();
  }
}

const evento: EstacionCreadaEvento = {
  eventoId: '5c0e7a1e-2b3c-4d5e-8f90-a1b2c3d4e5f6',
  ocurridoEn: '2026-12-17T10:00:00.000Z',
  estacionId: '0b6f3a3e-6b8e-4f8b-9d1a-2f3c4d5e6f70',
  gestorId: '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b',
  capacidad: 20,
};

describe('ProyectorDisponibilidad', () => {
  let repositorio: DisponibilidadFalsa;
  let proyector: ProyectorDisponibilidad;

  beforeEach(() => {
    repositorio = new DisponibilidadFalsa();
    proyector = new ProyectorDisponibilidad(repositorio);
  });

  it('inicializa la disponibilidad con el gestor, la estación y la capacidad del evento', async () => {
    await proyector.estacionCreada(evento);

    expect(repositorio.inicializadas).toEqual([
      {
        gestorId: evento.gestorId,
        estacionId: evento.estacionId,
        capacidad: 20,
      },
    ]);
  });

  it('propaga el error si el repositorio falla', async () => {
    jest
      .spyOn(repositorio, 'inicializar')
      .mockRejectedValue(new Error('redis caído'));

    await expect(proyector.estacionCreada(evento)).rejects.toThrow(
      'redis caído',
    );
  });
});
