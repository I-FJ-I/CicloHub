// Crea el fichero de json-server la primera vez. Si ya existe, no lo toca,
// así que los datos se conservan al reiniciar.
import { copyFileSync, existsSync } from 'node:fs';

const carpeta = 'apps/transportistas/data';
const datos = `${carpeta}/db.json`;

if (!existsSync(datos)) copyFileSync(`${carpeta}/db.inicial.json`, datos);
