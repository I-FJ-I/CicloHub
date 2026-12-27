import bcrypt from 'bcryptjs';
import { TransportistasMemoryRepository } from '../../infrastructure/persistence/transportistas.memory.repository';
import {
  ContrasenaCortaError,
  CredencialesInvalidasError,
  EmailFormatoInvalidoError,
  NombreTransportistaVacioError,
  EmailYaRegistradoError,
} from '../../domain/errores';
import { AuthService } from './servicio-auth';

// bcrypt con el coste mínimo (4) para que los tests no tarden
const COSTE_TEST = 4;
const CONTRASENA = 'una-contrasena-larga-y-segura';
// La misma contraseña con la ñ como un solo carácter (U+00F1) y como n +
// tilde combinada (U+0303).
const CON_ENIE_COMPUESTA = 'contrase\u00f1a-de-a\u00f1o-nuevo';
const CON_ENIE_DESCOMPUESTA = 'contrasen\u0303a-de-an\u0303o-nuevo';

const datos = {
  nombre: 'Jesús Sánchez',
  email: 'jesus@ejemplo.com',
  contrasena: CONTRASENA,
};

function crearServicio() {
  const repositorio = new TransportistasMemoryRepository();
  return { repositorio, servicio: new AuthService(repositorio, COSTE_TEST) };
}

describe('AuthService', () => {
  afterEach(() => jest.restoreAllMocks());

  describe('registrar', () => {
    it('guarda el transportista con la contraseña cifrada, no en claro', async () => {
      const { servicio, repositorio } = crearServicio();

      const r = await servicio.registrar(datos);

      expect(r.ok).toBe(true);
      expect(repositorio.filas).toHaveLength(1);
      const [fila] = repositorio.filas;
      expect(fila.nombre.valor).toBe('Jesús Sánchez');
      expect(fila.email.valor).toBe('jesus@ejemplo.com');
      expect(fila.hashContrasena).not.toContain(CONTRASENA);
      expect(await bcrypt.compare(CONTRASENA, fila.hashContrasena)).toBe(true);
    });

    it('con un email ya registrado devuelve un error general y no crea otra fila', async () => {
      const { servicio, repositorio } = crearServicio();
      await servicio.registrar(datos);

      const r = await servicio.registrar({ ...datos, nombre: 'Juan Pérez' });

      expect(!r.ok && Object.keys(r.error)).toEqual(['general']);
      expect(!r.ok && r.error.general).toBeInstanceOf(EmailYaRegistradoError);
      expect(repositorio.filas).toHaveLength(1);
      // y no toca la cuenta que ya existía
      expect(repositorio.filas[0].nombre.valor).toBe('Jesús Sánchez');
    });

    it('el mensaje del email repetido es genérico: no dice que ya exista', async () => {
      const { servicio } = crearServicio();
      await servicio.registrar(datos);

      const r = await servicio.registrar(datos);

      const mensaje = !r.ok ? r.error.general?.mensaje : '';
      expect(mensaje).toContain('No hemos podido crear la cuenta');
      expect(mensaje).not.toMatch(/email|existe|registrad/i);
    });

    it('con dos altas simultáneas del mismo email solo guarda una', async () => {
      const { servicio, repositorio } = crearServicio();
      // Con el hash inmediato, las dos altas avanzan a la par. Si no, la primera
      // guarda antes de que la otra busque y el test pasaría sin cerrojo
      const hash: jest.SpyInstance = jest.spyOn(bcrypt, 'hash');
      hash.mockResolvedValue('hash');

      const resultados = await Promise.all([
        servicio.registrar(datos),
        servicio.registrar(datos),
      ]);

      // Una crea la cuenta y la otra recibe el error
      expect(resultados.filter((r) => r.ok)).toHaveLength(1);
      expect(repositorio.filas).toHaveLength(1);
    });

    it('recoge los errores de los tres campos a la vez', async () => {
      const { servicio, repositorio } = crearServicio();

      const r = await servicio.registrar({
        nombre: '   ',
        email: 'no-es-un-email',
        contrasena: 'corta',
      });

      expect(!r.ok && r.error.nombre).toBeInstanceOf(
        NombreTransportistaVacioError,
      );
      expect(!r.ok && r.error.email).toBeInstanceOf(EmailFormatoInvalidoError);
      expect(!r.ok && r.error.contrasena).toBeInstanceOf(ContrasenaCortaError);
      expect(repositorio.filas).toHaveLength(0);
    });

    it('solo informa de los campos que fallan', async () => {
      const { servicio } = crearServicio();

      const r = await servicio.registrar({ ...datos, email: 'mal' });

      expect(!r.ok && Object.keys(r.error)).toEqual(['email']);
    });
  });

  describe('validarCredenciales', () => {
    it('devuelve id y nombre, y nunca el hash, si las credenciales son correctas', async () => {
      const { servicio } = crearServicio();
      await servicio.registrar(datos);

      const r = await servicio.validarCredenciales(
        'jesus@ejemplo.com',
        CONTRASENA,
      );

      expect(r.ok && r.value).toEqual({ id: 1, nombre: 'Jesús Sánchez' });
    });

    it.each([
      ['compuesta', CON_ENIE_COMPUESTA, CON_ENIE_DESCOMPUESTA],
      ['descompuesta', CON_ENIE_DESCOMPUESTA, CON_ENIE_COMPUESTA],
    ])(
      'registrada con la ñ %s, se validan de la misma forma',
      async (_forma, alRegistrar, alEntrar) => {
        const { servicio } = crearServicio();
        await servicio.registrar({ ...datos, contrasena: alRegistrar });

        const r = await servicio.validarCredenciales(
          'jesus@ejemplo.com',
          alEntrar,
        );

        expect(r.ok).toBe(true);
      },
    );

    it('normaliza antes de contar los bytes: 36 ñ descompuestas no se descartan', async () => {
      const { servicio } = crearServicio();
      await servicio.registrar({ ...datos, contrasena: '\u00f1'.repeat(36) });

      const r = await servicio.validarCredenciales(
        'jesus@ejemplo.com',
        'n\u0303'.repeat(36),
      );

      expect(r.ok).toBe(true);
    });

    it('rechaza una contraseña errónea', async () => {
      const { servicio } = crearServicio();
      await servicio.registrar(datos);

      const r = await servicio.validarCredenciales('jesus@ejemplo.com', 'otra');

      expect(!r.ok && r.error).toBeInstanceOf(CredencialesInvalidasError);
    });

    it.each([
      ['no existe', 'nadie@correo.com'],
      ['está mal escrito', 'esto-no-es-un-email'],
    ])(
      'si el email %s, da el mismo error y llama igualmente a compare (hash ficticio)',
      async (_caso, email) => {
        const { servicio } = crearServicio();
        const compare = jest.spyOn(bcrypt, 'compare');

        const r = await servicio.validarCredenciales(email, CONTRASENA);

        expect(!r.ok && r.error).toBeInstanceOf(CredencialesInvalidasError);
        expect(compare).toHaveBeenCalledTimes(1);
      },
    );

    it('no se entra con la contraseña correcta de 72 bytes más un carácter', async () => {
      // bcrypt ignora lo que pasa de 72 bytes: sin comprobarlo, entraría
      const { servicio } = crearServicio();
      const justa = 'a'.repeat(72);
      await servicio.registrar({ ...datos, contrasena: justa });

      const r = await servicio.validarCredenciales(
        'jesus@ejemplo.com',
        `${justa}a`,
      );

      expect(!r.ok && r.error).toBeInstanceOf(CredencialesInvalidasError);
    });
  });
});
