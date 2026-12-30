import { ArgumentsHost, UnauthorizedException } from '@nestjs/common';
import { SesionRequeridaFilter } from './sesion-requerida.filter';

// formato es el que prefiere la petición.
function capturar(formato: 'html' | 'json') {
  const res = {
    redirect: jest.fn(),
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  };
  const host = {
    switchToHttp: () => ({
      getRequest: () => ({ accepts: () => formato }),
      getResponse: () => res,
    }),
  } as unknown as ArgumentsHost;

  new SesionRequeridaFilter().catch(new UnauthorizedException(), host);
  return res;
}

describe('SesionRequeridaFilter', () => {
  it('una página redirige a /login', () => {
    expect(capturar('html').redirect).toHaveBeenCalledWith('/login');
  });

  it('una petición de axios recibe el 401 en JSON, sin redirección', () => {
    const res = capturar('json');

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      statusCode: 401,
      message: 'Unauthorized',
    });
    expect(res.redirect).not.toHaveBeenCalled();
  });
});
