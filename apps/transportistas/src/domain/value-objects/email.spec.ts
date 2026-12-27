import { EmailInvalidoError } from '../errores';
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
    expect(!r.ok && r.error).toBeInstanceOf(EmailInvalidoError);
  });

  it('rechaza un email de más de 254 caracteres', () => {
    const largo = `${'a'.repeat(LONGITUD_MAXIMA_EMAIL)}@ejemplo.com`;
    const r = Email.crear(largo);
    expect(!r.ok && r.error).toBeInstanceOf(EmailInvalidoError);
  });

  it.each([undefined, null, 42])(
    'rechaza un valor que no es string (%s)',
    (valor) => {
      const r = Email.crear(valor as unknown as string);
      expect(!r.ok && r.error).toBeInstanceOf(EmailInvalidoError);
    },
  );
});
