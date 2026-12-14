import { EstacionesController } from './estaciones.controller';

describe('EstacionesController', () => {
  it('responde al patrón de salud con su estado', () => {
    expect(new EstacionesController().health()).toEqual({
      status: 'UP',
      servicio: 'estaciones',
    });
  });
});
