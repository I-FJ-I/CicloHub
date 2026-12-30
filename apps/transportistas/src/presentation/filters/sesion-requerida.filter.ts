import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request, Response } from 'express';

// Captura el 401 de session.guard y redirige al formulario de login.
// Axios recibe el 401 en JSON para asi reseguir la redirección.
// Es global: capturaría cualquier UnauthorizedException de la app.
@Catch(UnauthorizedException)
export class SesionRequeridaFilter implements ExceptionFilter {
  catch(excepcion: UnauthorizedException, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const res = http.getResponse<Response>();

    // axios pide JSON en la cabecera Accept y el navegador, al abrir una
    // página, HTML. Si la petición no prefiere ninguno, se trata como página.
    const formato = http.getRequest<Request>().accepts(['html', 'json']);
    if (formato === 'json') {
      res.status(excepcion.getStatus()).json(excepcion.getResponse());
      return;
    }
    res.redirect('/login');
  }
}
