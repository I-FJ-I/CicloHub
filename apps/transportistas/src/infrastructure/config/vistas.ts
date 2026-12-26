import { join } from 'node:path';
import type { NestExpressApplication } from '@nestjs/platform-express';
import hbs from 'hbs';

/**
 * Configura Handlebars y los ficheros estáticos.
 * `raiz` es la carpeta que contiene `presentation/`: `src` en los tests y
 * `dist/apps/transportistas` en la app compilada.
 */
export function configurarVistas(
  app: NestExpressApplication,
  raiz: string,
): void {
  const vistas = join(raiz, 'presentation', 'views');

  app.useStaticAssets(join(raiz, 'presentation', 'public'));
  app.setBaseViewsDir(vistas);
  app.setViewEngine('hbs');
  hbs.registerPartials(join(vistas, 'partials'));
}
