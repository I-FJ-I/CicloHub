import {
  NombreTransportistaDemasiadoLargoError,
  NombreTransportistaVacioError,
} from '../errores';
import {
  LONGITUD_MAXIMA_NOMBRE,
  NombreTransportista,
} from './nombre-transportista';

describe('NombreTransportista', () => {
  it('quita los espacios de los extremos', () => {
    const r = NombreTransportista.crear('  Jesús Sánchez  ');

    expect(r.ok && r.value.valor).toBe('Jesús Sánchez');
  });

  it('acepta un nombre de una sola letra', () => {
    expect(NombreTransportista.crear('Ñ').ok).toBe(true);
  });

  it.each(["Jesús-Sánchez O'Brien", '李小龍', 'Zoë Müller'])(
    'acepta apóstrofos, guiones y otros alfabetos: %s',
    (valor) => {
      expect(NombreTransportista.crear(valor).ok).toBe(true);
    },
  );

  it('acepta 100 caracteres', () => {
    expect(
      NombreTransportista.crear('a'.repeat(LONGITUD_MAXIMA_NOMBRE)).ok,
    ).toBe(true);
  });

  it('cuenta caracteres y no unidades de UTF-16: 100 emojis caben', () => {
    expect(
      NombreTransportista.crear('🚲'.repeat(LONGITUD_MAXIMA_NOMBRE)).ok,
    ).toBe(true);
  });

  it('rechaza 101 caracteres', () => {
    const r = NombreTransportista.crear('a'.repeat(LONGITUD_MAXIMA_NOMBRE + 1));
    expect(!r.ok && r.error).toBeInstanceOf(
      NombreTransportistaDemasiadoLargoError,
    );
  });

  it.each(['', '   '])('rechaza el nombre vacío «%s»', (valor) => {
    const r = NombreTransportista.crear(valor);
    expect(!r.ok && r.error).toBeInstanceOf(NombreTransportistaVacioError);
  });

  it.each([undefined, null, 42])(
    'rechaza un valor que no es string (%s)',
    (valor) => {
      const r = NombreTransportista.crear(valor as unknown as string);
      expect(!r.ok && r.error).toBeInstanceOf(NombreTransportistaVacioError);
    },
  );
});
