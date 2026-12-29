import type { Request } from 'express';
import { PanelController } from './panel.controller';

describe('PanelController', () => {
  it('devuelve el título y el nombre de quien ha entrado', () => {
    const req = {
      session: { usuario: { id: 1, nombre: 'Jesús Sánchez' } },
    } as unknown as Request;

    expect(new PanelController().panel(req)).toEqual({
      titulo: 'Panel',
      nombre: 'Jesús Sánchez',
    });
  });
});
