import { Body, Controller, Get, Post, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import {
  AuthService,
  type ErroresRegistro,
} from '../../application/services/servicio-auth';

// Devuelve cadena vacía si el valor introducido no es texto.
const texto = (valor: unknown): string =>
  typeof valor === 'string' ? valor : '';

type Campo = Exclude<keyof ErroresRegistro, 'general'>;
const CAMPOS_REGISTRO: Campo[] = ['nombre', 'email', 'contrasena'];

// Extrae el mensaje de los errores de dominio
function mensajes(errores: ErroresRegistro): Record<string, string> {
  return Object.fromEntries(
    CAMPOS_REGISTRO.filter((campo) => errores[campo]).map((campo) => [
      campo,
      errores[campo]?.mensaje ?? '',
    ]),
  );
}

@Controller()
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Get('registro')
  verRegistro(@Req() req: Request, @Res() res: Response): void {
    // Quien ya haya entrado no tiene que registrarse de nuevo.
    if (req.session.usuario) return res.redirect('/panel');
    res.render('registro', { titulo: 'Crear cuenta', valores: {} });
  }

  @Post('registro')
  async registrar(
    @Body() cuerpo: Record<string, unknown> | undefined,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    // Quien ya haya entrado no tiene que registrarse de nuevo.
    if (req.session.usuario) return res.redirect('/panel');

    const datos = {
      nombre: texto(cuerpo?.nombre),
      email: texto(cuerpo?.email),
      contrasena: texto(cuerpo?.contrasena),
    };

    const resultado = await this.auth.registrar(datos);

    if (!resultado.ok) {
      // Se vuelve a pintar el formulario con sus errores. Se devuelven el
      // nombre y el email que escribió, pero no la contraseña.
      const errores = resultado.error;
      // Si el error es general, es el error del email repetido.
      const campoConFoco = CAMPOS_REGISTRO.find((c) => errores[c]) ?? 'email';

      return res.status(422).render('registro', {
        titulo: 'Crear cuenta',
        valores: { nombre: datos.nombre, email: datos.email },
        errores: mensajes(errores),
        error: errores.general?.mensaje,
        // Solo un campo lleva el foco: el primero con error.
        foco: { [campoConFoco]: true },
        hayErrores: true,
      });
    }
    // Se redirige a iniciar sesión.
    res.redirect('/login');
  }
}
