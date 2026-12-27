import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  UnauthorizedException,
} from '@nestjs/common';
import type { Response } from 'express';

// Captura el 401 de session.guard y redirige al formulario de login.
// Es global: capturaría cualquier UnauthorizedException de la app.
@Catch(UnauthorizedException)
export class SesionRequeridaFilter implements ExceptionFilter {
  catch(_excepcion: UnauthorizedException, host: ArgumentsHost): void {
    host.switchToHttp().getResponse<Response>().redirect('/login');
  }
}
