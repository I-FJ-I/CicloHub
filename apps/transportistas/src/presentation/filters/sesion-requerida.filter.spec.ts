import { ArgumentsHost, UnauthorizedException } from '@nestjs/common';
import { SesionRequeridaFilter } from './sesion-requerida.filter';

describe('SesionRequeridaFilter', () => {
  it('redirige a /login', () => {
    const redirect = jest.fn();
    const host = {
      switchToHttp: () => ({ getResponse: () => ({ redirect }) }),
    } as unknown as ArgumentsHost;

    new SesionRequeridaFilter().catch(new UnauthorizedException(), host);

    expect(redirect).toHaveBeenCalledWith('/login');
  });
});
