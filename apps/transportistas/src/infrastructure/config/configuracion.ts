export interface Configuracion {
  /** API de CicloHub: estaciones y bicicletas. */
  pasarelaUrl: string;
  /** json-server con los datos propios de la app. */
  datosUrl: string;
  /** Gestor para el que trabaja la app hasta que haya JWT. */
  gestorId: string;
  /** Secreto con el que se firma la cookie de sesión */
  sessionSecret: string;
}

export const CONFIGURACION = Symbol('CONFIGURACION');

export const LONGITUD_MINIMA_SESSION_SECRET = 32;

const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// Si falta el gestor, la app no arranca: es mejor que fallar en cada petición.
export function leerConfiguracion(env: NodeJS.ProcessEnv): Configuracion {
  const gestorId = env.GESTOR_ID ?? '';
  if (!UUID_V4.test(gestorId)) {
    throw new Error('GESTOR_ID es obligatorio y debe ser un UUID v4');
  }
  const sessionSecret = env.SESSION_SECRET ?? '';
  if (sessionSecret.length < LONGITUD_MINIMA_SESSION_SECRET) {
    throw new Error(
      `SESSION_SECRET es obligatoria y debe tener al menos ${LONGITUD_MINIMA_SESSION_SECRET} caracteres`,
    );
  }
  return {
    pasarelaUrl: env.PASARELA_URL ?? 'http://localhost:3000',
    datosUrl: env.DATOS_URL ?? 'http://localhost:3004',
    gestorId,
    sessionSecret,
  };
}
