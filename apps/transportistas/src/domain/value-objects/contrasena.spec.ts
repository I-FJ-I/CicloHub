import { ContrasenaCortaError, ContrasenaLargaError } from '../errores';
import {
  BYTES_MAXIMOS_CONTRASENA,
  Contrasena,
  LONGITUD_MINIMA_CONTRASENA,
} from './contrasena';

describe('Contrasena', () => {
  it('acepta 15 caracteres, el mínimo', () => {
    expect(Contrasena.crear('a'.repeat(LONGITUD_MINIMA_CONTRASENA)).ok).toBe(
      true,
    );
  });

  it('rechaza 14 caracteres', () => {
    const r = Contrasena.crear('a'.repeat(LONGITUD_MINIMA_CONTRASENA - 1));
    expect(!r.ok && r.error).toBeInstanceOf(ContrasenaCortaError);
  });

  it('no exige mayúsculas, números ni símbolos', () => {
    expect(Contrasena.crear('todo en minusculas y sin numeros').ok).toBe(true);
  });

  it('cuenta caracteres y no bytes para el mínimo: 15 ñ son 15', () => {
    expect(Contrasena.crear('ñ'.repeat(LONGITUD_MINIMA_CONTRASENA)).ok).toBe(
      true,
    );
  });

  it('acepta exactamente 72 bytes', () => {
    expect(Contrasena.crear('a'.repeat(BYTES_MAXIMOS_CONTRASENA)).ok).toBe(
      true,
    );
  });

  it('rechaza 73 bytes', () => {
    const r = Contrasena.crear('a'.repeat(BYTES_MAXIMOS_CONTRASENA + 1));

    expect(!r.ok && r.error).toBeInstanceOf(ContrasenaLargaError);
  });

  it('cuenta bytes y no caracteres para el máximo: 37 ñ son 74 bytes', () => {
    const r = Contrasena.crear('ñ'.repeat(37));
    expect(!r.ok && r.error).toBeInstanceOf(ContrasenaLargaError);
  });

  it('acepta 36 ñ: son 72 bytes', () => {
    expect(Contrasena.crear('ñ'.repeat(36)).ok).toBe(true);
  });

  describe('normalización de la contraseña', () => {
    // ñ como un solo carácter (U+00F1) y como n + tilde combinada (U+0303)
    const COMPUESTA = '\u00f1';
    const DESCOMPUESTA = 'n\u0303';

    it('las dos formas de escribir la ñ no son el mismo texto sin normalizar', () => {
      expect(DESCOMPUESTA).not.toBe(COMPUESTA);
      expect(DESCOMPUESTA.normalize('NFC')).toBe(COMPUESTA);
    });

    it('la ñ compuesta y la descompuesta dan la misma contraseña', () => {
      const a = Contrasena.crear(COMPUESTA.repeat(15));
      const b = Contrasena.crear(DESCOMPUESTA.repeat(15));

      expect(a.ok && b.ok && a.value.equals(b.value)).toBe(true);
      expect(b.ok && b.value.valor).toBe(COMPUESTA.repeat(15));
    });

    it('cuenta caracteres tras normalizar: 14 ñ descompuestas son 14 y no llegan al mínimo', () => {
      // Sin normalizar serían 28 caracteres y pasarían
      const r = Contrasena.crear(DESCOMPUESTA.repeat(14));
      expect(!r.ok && r.error).toBeInstanceOf(ContrasenaCortaError);
    });

    it('cuenta bytes tras normalizar: 36 ñ descompuestas son 72 bytes y caben', () => {
      // Sin normalizar serían 108 bytes y se rechazarían
      expect(Contrasena.crear(DESCOMPUESTA.repeat(36)).ok).toBe(true);
    });

    it('rechaza 37 ñ descompuestas: 74 bytes ya normalizadas', () => {
      const r = Contrasena.crear(DESCOMPUESTA.repeat(37));
      expect(!r.ok && r.error).toBeInstanceOf(ContrasenaLargaError);
    });
  });

  it.each([undefined, null, 42])(
    'rechaza un valor que no es string (%s)',
    (valor) => {
      const r = Contrasena.crear(valor as unknown as string);
      expect(!r.ok && r.error).toBeInstanceOf(ContrasenaCortaError);
    },
  );

  it('el mensaje de error no incluye la contraseña', () => {
    const r = Contrasena.crear('secreto');
    expect(!r.ok && r.error.mensaje).not.toContain('secreto');
  });
});
