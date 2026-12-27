import { leerConfiguracion } from './configuracion';

const GESTOR_ID = '3f1c2b9e-1a2b-4c3d-8e9f-0a1b2c3d4e5f';
const SESSION_SECRET = 'x'.repeat(32);

describe('leerConfiguracion', () => {
  it('usa las direcciones locales por defecto', () => {
    expect(leerConfiguracion({ GESTOR_ID, SESSION_SECRET })).toEqual({
      pasarelaUrl: 'http://localhost:3000',
      datosUrl: 'http://localhost:3004',
      gestorId: GESTOR_ID,
      sessionSecret: SESSION_SECRET,
    });
  });

  it('lee las direcciones de las variables de entorno', () => {
    expect(
      leerConfiguracion({
        GESTOR_ID,
        SESSION_SECRET,
        PASARELA_URL: 'http://pasarela:3000',
        DATOS_URL: 'http://datos-transportistas:3004',
      }),
    ).toEqual({
      pasarelaUrl: 'http://pasarela:3000',
      datosUrl: 'http://datos-transportistas:3004',
      gestorId: GESTOR_ID,
      sessionSecret: SESSION_SECRET,
    });
  });

  it.each([undefined, '', 'murcia', `${GESTOR_ID}x`])(
    'falla si GESTOR_ID no es un UUID v4 (%s)',
    (valor) => {
      expect(() =>
        leerConfiguracion({ GESTOR_ID: valor, SESSION_SECRET }),
      ).toThrow('GESTOR_ID es obligatorio y debe ser un UUID v4');
    },
  );

  it.each([undefined, '', 'x'.repeat(31)])(
    'falla si SESSION_SECRET falta o tiene menos de 32 caracteres (%s)',
    (valor) => {
      expect(() =>
        leerConfiguracion({ GESTOR_ID, SESSION_SECRET: valor }),
      ).toThrow('SESSION_SECRET es obligatoria y debe tener al menos 32');
    },
  );

  it('acepta un secreto de exactamente 32 caracteres', () => {
    expect(
      leerConfiguracion({ GESTOR_ID, SESSION_SECRET: 'x'.repeat(32) })
        .sessionSecret,
    ).toHaveLength(32);
  });
});
