import type { DomainEvent } from '@app/core';
import { EstacionDadaDeAltaEvent } from '../../domain/events/eventos';
import { aEventoIntegracion } from './eventos-integracion';
import { BicicletaDadaDeAltaEvent } from '../../domain/events/bicicleta-dada-de-alta.event';

const ESTACION = '0b6f3a3e-6b8e-4f8b-9d1a-2f3c4d5e6f70';
const GESTOR = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';
const BICICLETA = '5c7d9e1f-2a3b-4c4d-8e5f-6a7b8c9d0e1f';

describe('aEventoIntegracion', () => {
  it('traduce el alta al contrato estaciones.estacion.alta', () => {
    const evento = new EstacionDadaDeAltaEvent(ESTACION, GESTOR, 20);

    const r = aEventoIntegracion(evento);

    expect(r?.nombre).toBe('estaciones.estacion.alta');
    expect(r?.payload).toMatchObject({
      estacionId: ESTACION,
      gestorId: GESTOR,
      capacidad: 20,
      ocurridoEn: evento.occurredOn.toISOString(),
    });
  });

  it('cada traducción lleva un eventoId distinto', () => {
    const evento = new EstacionDadaDeAltaEvent(ESTACION, GESTOR, 20);

    const a = aEventoIntegracion(evento)?.payload as { eventoId: string };
    const b = aEventoIntegracion(evento)?.payload as { eventoId: string };

    expect(a.eventoId).not.toBe(b.eventoId);
  });

  it('un evento de dominio sin contrato público no se publica (null)', () => {
    const otro: DomainEvent = { occurredOn: new Date() };

    expect(aEventoIntegracion(otro)).toBeNull();
  });

  it('traduce el alta de una bicicleta al contrato estaciones.bicicleta.alta', () => {
    const evento = new BicicletaDadaDeAltaEvent(
      BICICLETA,
      GESTOR,
      ESTACION,
      'MU-001',
    );

    const r = aEventoIntegracion(evento);

    expect(r?.nombre).toBe('estaciones.bicicleta.alta');
    expect(r?.payload).toEqual({
      eventoId: expect.stringMatching(/^[0-9a-f-]{36}$/) as string,
      ocurridoEn: evento.occurredOn.toISOString(),
      gestorId: GESTOR,
      bicicletaId: BICICLETA,
      estacionId: ESTACION,
      codigo: 'MU-001',
    });
  });
});
