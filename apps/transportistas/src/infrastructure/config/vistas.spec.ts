import { join } from 'node:path';
import type { NestExpressApplication } from '@nestjs/platform-express';
import hbs from 'hbs';
import { configurarVistas } from './vistas';

describe('configurarVistas', () => {
  it('registra los estáticos, las vistas, los partials y el motor hbs', () => {
    const registerPartials = jest
      .spyOn(hbs, 'registerPartials')
      .mockImplementation();
    const useStaticAssets = jest.fn();
    const setBaseViewsDir = jest.fn();
    const setViewEngine = jest.fn();

    configurarVistas(
      {
        useStaticAssets,
        setBaseViewsDir,
        setViewEngine,
      } as unknown as NestExpressApplication,
      'raiz',
    );

    const vistas = join('raiz', 'presentation', 'views');
    expect(useStaticAssets).toHaveBeenCalledWith(
      join('raiz', 'presentation', 'public'),
    );
    expect(setBaseViewsDir).toHaveBeenCalledWith(vistas);
    expect(setViewEngine).toHaveBeenCalledWith('hbs');
    expect(registerPartials).toHaveBeenCalledWith(join(vistas, 'partials'));
  });
});
