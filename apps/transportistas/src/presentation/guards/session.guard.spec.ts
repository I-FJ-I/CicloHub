import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { SessionGuard } from './session.guard';

function contextoCon(req: object): ExecutionContext {
  return {
    switchToHttp: () => ({ getRequest: () => req }),
  } as unknown as ExecutionContext;
}

describe('SessionGuard', () => {
  const guard = new SessionGuard();

  it('deja pasar si hay un usuario en la sesión', () => {
    const req = { session: { usuario: { id: 1, nombre: 'Jesús Sánchez' } } };

    expect(guard.canActivate(contextoCon(req))).toBe(true);
  });

  it('lanza UnauthorizedException si la sesión no tiene usuario', () => {
    expect(() => guard.canActivate(contextoCon({ session: {} }))).toThrow(
      UnauthorizedException,
    );
  });

  it('lanza UnauthorizedException si la petición no tiene sesión', () => {
    expect(() => guard.canActivate(contextoCon({}))).toThrow(
      UnauthorizedException,
    );
  });
});
