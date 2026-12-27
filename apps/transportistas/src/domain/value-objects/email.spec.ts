import {
  EmailFormatoInvalidoError,
  EmailDemasiadoLargoError,
} from '../errores';
import { Email, LONGITUD_MAXIMA_EMAIL } from './email';

describe('Email', () => {
  it('lo normaliza: sin espacios en los extremos y en minúsculas', () => {
    const r = Email.crear('  Jesus.Sanchez@Ejemplo.COM ');
    expect(r.ok && r.value.valor).toBe('jesus.sanchez@ejemplo.com');
  });

  it('considera iguales dos emails que solo difieren en mayúsculas', () => {
    const a = Email.crear('JESUS@ejemplo.com');
    const b = Email.crear('jesus@ejemplo.com');
    expect(a.ok && b.ok && a.value.equals(b.value)).toBe(true);
  });

  it('acepta el signo + y los subdominios', () => {
    expect(Email.crear('jesus+bici@mail.murcia.es').ok).toBe(true);
  });

  it.each([
    '',
    '   ',
    'jesus',
    'jesus@',
    '@ejemplo.com',
    'jesus@ejemplo',
    'jesus sanchez@ejemplo.com',
    'jesus@@ejemplo.com',
  ])('rechaza «%s»', (valor) => {
    const r = Email.crear(valor);
    expect(!r.ok && r.error).toBeInstanceOf(EmailFormatoInvalidoError);
  });

  it('acepta un email de 254 caracteres y rechaza uno de 255', () => {
    const conLongitud = (n: number) =>
      `${'a'.repeat(n - '@ejemplo.com'.length)}@ejemplo.com`;
    const justo = Email.crear(conLongitud(LONGITUD_MAXIMA_EMAIL));
    const largo = Email.crear(conLongitud(LONGITUD_MAXIMA_EMAIL + 1));
    expect(justo.ok).toBe(true);
    expect(!largo.ok && largo.error).toBeInstanceOf(EmailDemasiadoLargoError);
  });

  it.each([undefined, null, 42])(
    'rechaza un valor que no es string (%s)',
    (valor) => {
      const r = Email.crear(valor as unknown as string);
      expect(!r.ok && r.error).toBeInstanceOf(EmailFormatoInvalidoError);
    },
  );
});
