import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';

// Protege una ruta: si no hay un usuario en la sesión, lanza 401.
@Injectable()
export class SessionGuard implements CanActivate {
  canActivate(contexto: ExecutionContext): boolean {
    const req = contexto.switchToHttp().getRequest<Request>();
    if (!req.session?.usuario) throw new UnauthorizedException();
    return true;
  }
}
