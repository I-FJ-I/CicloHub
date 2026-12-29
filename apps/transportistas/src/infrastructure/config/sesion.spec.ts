import type { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import { SesionRequeridaFilter } from '../../presentation/filters/sesion-requerida.filter';
import type { Configuracion } from './configuracion';
import { configurarSesion } from './sesion';

type Middleware = (req: Request, res: Response, next: NextFunction) => void;

// No se prueba la configuración de la sesión al ser una dependencia
// de express-session. Se prueba en los tests e2e.
describe('configurarSesion', () => {
  it('registra el filtro y pasa a las vistas el usuario de la sesión', () => {
    const use = jest.fn<void, [Middleware]>();
    const useGlobalFilters = jest.fn();
    const app = { use, useGlobalFilters } as unknown as NestExpressApplication;
    const config = {
      sessionSecret: 'secreto-inventado-solo-para-tests',
    } as Configuracion;

    configurarSesion(app, config);

    // El primer middleware es express-session; el segundo, el nuestro
    const [, [pasarUsuario]] = use.mock.calls;
    const usuario = { id: 1, nombre: 'Jesús Sánchez' };
    const res = { locals: {} } as Response;
    const next = jest.fn();
    pasarUsuario({ session: { usuario } } as unknown as Request, res, next);

    expect(res.locals.usuario).toEqual(usuario);
    expect(next).toHaveBeenCalledTimes(1);
    expect(useGlobalFilters).toHaveBeenCalledWith(
      expect.any(SesionRequeridaFilter),
    );
  });
});
