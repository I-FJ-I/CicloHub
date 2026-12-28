import type { Request, Response } from 'express';
import type { AuthService } from '../../application/services/servicio-auth';
import {
  ContrasenaCortaError,
  CredencialesInvalidasError,
  EmailFormatoInvalidoError,
  EmailYaRegistradoError,
} from '../../domain/errores';
import { AuthController } from './auth.controller';

const usuario = { id: 1, nombre: 'Jesús Sánchez' };
const datos = {
  nombre: 'Jesús Sánchez',
  email: 'jesus@ejemplo.com',
  contrasena: 'una-contrasena-larga-y-segura',
};

function crear() {
  const auth = { registrar: jest.fn(), validarCredenciales: jest.fn() };
  const res = {
    redirect: jest.fn(),
    render: jest.fn(),
    status: jest.fn().mockReturnThis(),
    clearCookie: jest.fn(),
  };
  return {
    auth,
    res,
    respuesta: res as unknown as Response,
    controlador: new AuthController(auth as unknown as AuthService),
  };
}

const peticion = (sesion: object = {}) =>
  ({ session: sesion }) as unknown as Request;

describe('AuthController', () => {
  it('con la sesión iniciada, las cuatro rutas redirigen a /panel sin llamar al servicio', async () => {
    const { controlador, auth, res, respuesta } = crear();
    const req = peticion({ usuario });

    controlador.verRegistro(req, respuesta);
    controlador.verLogin(req, respuesta);
    await controlador.registrar(datos, req, respuesta);
    await controlador.entrar(datos, req, respuesta);

    expect(res.redirect.mock.calls).toEqual(Array(4).fill(['/panel']));
    expect(auth.registrar).not.toHaveBeenCalled();
    expect(auth.validarCredenciales).not.toHaveBeenCalled();
  });

  describe('registrar', () => {
    it('con datos válidos redirige a /login', async () => {
      const { controlador, auth, res, respuesta } = crear();
      auth.registrar.mockResolvedValue({ ok: true });

      await controlador.registrar(datos, peticion(), respuesta);

      expect(auth.registrar).toHaveBeenCalledWith(datos);
      expect(res.redirect).toHaveBeenCalledWith('/login');
    });

    it('con errores repinta el formulario', async () => {
      const { controlador, auth, res, respuesta } = crear();
      const email = new EmailFormatoInvalidoError();
      const contrasena = new ContrasenaCortaError(15);
      auth.registrar.mockResolvedValue({
        ok: false,
        error: { email, contrasena },
      });

      await controlador.registrar(datos, peticion(), respuesta);

      expect(res.status).toHaveBeenCalledWith(422);
      expect(res.render).toHaveBeenCalledWith('registro', {
        titulo: 'Crear cuenta',
        valores: { nombre: datos.nombre, email: datos.email },
        errores: { email: email.mensaje, contrasena: contrasena.mensaje },
        error: undefined,
        foco: { email: true },
        hayErrores: true,
      });
    });

    it('con el email repetido muestra el error general y pone el foco en el email', async () => {
      const { controlador, auth, res, respuesta } = crear();
      const general = new EmailYaRegistradoError();
      auth.registrar.mockResolvedValue({ ok: false, error: { general } });

      await controlador.registrar(datos, peticion(), respuesta);

      expect(res.render).toHaveBeenCalledWith(
        'registro',
        expect.objectContaining({
          errores: {},
          error: general.mensaje,
          foco: { email: true },
        }),
      );
    });
  });

  describe('entrar', () => {
    it('regenera la sesión, guarda en ella el usuario y redirige a /panel', async () => {
      const { controlador, auth, res, respuesta } = crear();
      auth.validarCredenciales.mockResolvedValue({ ok: true, value: usuario });
      const regenerate = jest.fn((fin: () => void) => fin());
      const req = peticion({ regenerate });

      await controlador.entrar(datos, req, respuesta);

      expect(regenerate).toHaveBeenCalledTimes(1);
      expect(req.session.usuario).toEqual(usuario);
      expect(res.redirect).toHaveBeenCalledWith('/panel');
    });

    it('si no se puede regenerar la sesión, falla y no deja entrar', async () => {
      const { controlador, auth, res, respuesta } = crear();
      auth.validarCredenciales.mockResolvedValue({ ok: true, value: usuario });
      const regenerate = jest.fn((fin: (error: Error) => void) =>
        fin(new Error('almacén caído')),
      );
      const req = peticion({ regenerate });

      await expect(controlador.entrar(datos, req, respuesta)).rejects.toThrow(
        'No se pudo crear la sesión nueva',
      );
      expect(req.session.usuario).toBeUndefined();
      expect(res.redirect).not.toHaveBeenCalled();
    });

    it('con credenciales incorrectas responde 401', async () => {
      const { controlador, auth, res, respuesta } = crear();
      const error = new CredencialesInvalidasError();
      auth.validarCredenciales.mockResolvedValue({ ok: false, error });

      await controlador.entrar(datos, peticion(), respuesta);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.render).toHaveBeenCalledWith('login', {
        titulo: 'Entrar',
        valores: { email: datos.email },
        error: error.mensaje,
        foco: { email: true },
      });
    });
  });

  it('salir destruye la sesión, borra la cookie y redirige al inicio', async () => {
    const { controlador, res, respuesta } = crear();
    const destroy = jest.fn((fin: () => void) => fin());

    await controlador.salir(peticion({ destroy }), respuesta);

    expect(destroy).toHaveBeenCalledTimes(1);
    expect(res.clearCookie).toHaveBeenCalledWith('connect.sid');
    expect(res.redirect).toHaveBeenCalledWith('/');
  });
});
