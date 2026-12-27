import { Injectable, Optional } from '@nestjs/common';
import { DomainError, err, ok, Result } from '@app/core';
import AsyncLock from 'async-lock';
import bcrypt from 'bcryptjs';
import {
  CredencialesInvalidasError,
  EmailYaRegistradoError,
} from '../../domain/errores';
import { TransportistasRepository } from '../../domain/repositories/transportistas.repository';
import { NuevoTransportista, Transportista } from '../../domain/transportista';
import {
  BYTES_MAXIMOS_CONTRASENA,
  Contrasena,
} from '../../domain/value-objects/contrasena';
import { Email } from '../../domain/value-objects/email';
import { NombreTransportista } from '../../domain/value-objects/nombre-transportista';

// Factor de coste de bcrypt. Incrementar el coste duplica el tiempo necesario para
// calcular el hash.
export const COSTE_BCRYPT = 10;

export interface DatosRegistro {
  nombre: string;
  email: string;
  contrasena: string;
}

export interface ErroresRegistro {
  nombre?: DomainError;
  email?: DomainError;
  contrasena?: DomainError;
  general?: DomainError;
}

// Lo único que se guarda en la sesión de un usuario.
export interface UsuarioSesion {
  id: number;
  nombre: string;
}

@Injectable()
export class AuthService {
  private readonly cerrojo = new AsyncLock();
  // Hash de una contraseña inventada, con el mismo coste que los reales. Se
  // empieza a calcular al crear el servicio (al arrancar la app) y solo sirve
  // para que el login con un email inexistente tarde lo mismo que uno real.
  private readonly hashFicticio: Promise<string>;

  // coste solo se cambia en los tests, para que no tarden.
  constructor(
    private readonly repositorio: TransportistasRepository,
    @Optional() private readonly coste: number = COSTE_BCRYPT,
  ) {
    this.hashFicticio = bcrypt.hash('contrasena-ficticia-sin-usuario', coste);
  }

  // Devuelve err con un error por campo si los datos no son válidos, o con un
  // error general si el email ya está registrado.
  async registrar(
    datos: DatosRegistro,
  ): Promise<Result<void, ErroresRegistro>> {
    // Se validan los tres campos para mostrar todos los errores a la vez
    const nombre = NombreTransportista.crear(datos.nombre);
    const email = Email.crear(datos.email);
    const contrasena = Contrasena.crear(datos.contrasena);
    if (!nombre.ok || !email.ok || !contrasena.ok) {
      const errores: ErroresRegistro = {};
      if (!nombre.ok) errores.nombre = nombre.error;
      if (!email.ok) errores.email = email.error;
      if (!contrasena.ok) errores.contrasena = contrasena.error;
      return err(errores);
    }

    // El hash se calcula fuera del cerrojo, porque es lento
    const hashContrasena = await bcrypt.hash(
      contrasena.value.valor,
      this.coste,
    );

    // Buscar y guardar van juntos dentro del cerrojo del email: si no, dos
    // registros simultáneos del mismo email crearían dos filas
    const alta = await this.cerrojo.acquire(email.value.valor, () =>
      this.guardarSiNoExiste({
        nombre: nombre.value,
        email: email.value,
        hashContrasena,
      }),
    );
    if (!alta.ok) return err({ general: alta.error });
    return ok(undefined);
  }

  async validarCredenciales(
    email: string,
    contrasena: string,
  ): Promise<Result<UsuarioSesion, CredencialesInvalidasError>> {
    const emailValido = Email.crear(email);
    const transportista = emailValido.ok
      ? await this.repositorio.buscarPorEmail(emailValido.value)
      : null;
    // Se normaliza a NFC
    const normalizada =
      typeof contrasena === 'string' ? contrasena.normalize('NFC') : '';
    // Una contraseña que supere el límite de bcrypt no puede ser la de nadie:
    // se le pasa vacío en ese caso.
    const intento =
      Buffer.byteLength(normalizada, 'utf8') <= BYTES_MAXIMOS_CONTRASENA
        ? normalizada
        : '';

    // compare se llama siempre, aunque no haya usuario: con el hash ficticio
    // tarda lo mismo y el tiempo no delata si el email existe
    const hash = transportista
      ? transportista.hashContrasena
      : await this.hashFicticio;
    const coincide = await bcrypt.compare(intento, hash);

    // Error si las credenciales son inválidas
    if (!transportista || !coincide)
      return err(new CredencialesInvalidasError());
    return ok({ id: transportista.id, nombre: transportista.nombre.valor });
  }

  private async guardarSiNoExiste(
    nuevo: NuevoTransportista,
  ): Promise<Result<Transportista, EmailYaRegistradoError>> {
    if (await this.repositorio.buscarPorEmail(nuevo.email)) {
      return err(new EmailYaRegistradoError());
    }
    return ok(await this.repositorio.guardar(nuevo));
  }
}
