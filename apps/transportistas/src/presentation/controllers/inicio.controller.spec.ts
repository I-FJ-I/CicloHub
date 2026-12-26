import { InicioController } from './inicio.controller';

describe('InicioController', () => {
  it('devuelve el título de la página de inicio', () => {
    expect(new InicioController().inicio()).toEqual({ titulo: 'Inicio' });
  });
});
