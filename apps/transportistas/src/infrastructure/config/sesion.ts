import type { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import session from 'express-session';
import { SesionRequeridaFilter } from '../../presentation/filters/sesion-requerida.filter';
import type { Configuracion } from './configuracion';

const MAX_AGE = 3600000;

/**
 * Configura la sesión, lo que ven las vistas y el filtro que redirige al
 * login. Usado tanto por main.ts como por los tests e2e.
 */
export function configurarSesion(
  app: NestExpressApplication,
  config: Configuracion,
): void {
  app.use(
    session({
      // Firma la cookie para detectar que alguien la ha manipulado
      secret: config.sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        // No se envía en peticiones que vienen de otras webs (salvo al
        // navegar a un enlace).
        sameSite: 'lax',
        maxAge: MAX_AGE,
        // TODO: No se usa la opción secure dado a que la aplicación actualmente
        // trabaja con HTTP y no con HTTPS. Usar secure al desplegar con HTTPS.
      },
    }),
  );
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.locals.usuario = req.session.usuario;
    next();
  });
  app.useGlobalFilters(new SesionRequeridaFilter());
}
