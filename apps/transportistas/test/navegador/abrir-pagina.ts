// Utilizado solo para tests del navegador con jsdom.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import hbs from 'hbs';

const PRESENTACION = join(__dirname, '..', '..', 'src', 'presentation');

const leer = (vista: string): string =>
  readFileSync(join(PRESENTACION, 'views', `${vista}.hbs`), 'utf8');

// Pinta la plantilla real con esos datos y después carga el script, como hace
// el navegador con defer. axios no se carga: cada test pone el suyo.
export function abrirPagina(vista: string, datos: object): void {
  // Carga los partials en la plantilla, dado a que Nest solo lo hace al
  // arrancar la aplicación.
  hbs.handlebars.registerPartial(
    'botonInscripcion',
    leer('partials/botonInscripcion'),
  );
  document.body.innerHTML = hbs.handlebars.compile(leer(vista))(datos);
  jest.resetModules();
  jest.requireActual(join(PRESENTACION, 'public', 'js', 'estaciones.js'));
}
