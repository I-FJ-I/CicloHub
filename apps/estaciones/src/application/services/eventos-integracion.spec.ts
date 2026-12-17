import type { DomainEvent } from '@app/core';
import { EstacionDadaDeAltaEvent } from '../../domain/events/eventos';
import { aEventoIntegracion } from './eventos-integracion';

const ESTACION = '0b6f3a3e-6b8e-4f8b-9d1a-2f3c4d5e6f70';
const GESTOR = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';

describe('aEventoIntegracion', () => {
  it('traduce el alta al contrato estaciones.estacion.creada', () => {
    const evento = new EstacionDadaDeAltaEvent(ESTACION, GESTOR, 20);

    const r = aEventoIntegracion(evento);

    expect(r?.nombre).toBe('estaciones.estacion.creada');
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
});
