import { leerConfiguracion } from './configuracion';

const GESTOR_ID = '3f1c2b9e-1a2b-4c3d-8e9f-0a1b2c3d4e5f';

describe('leerConfiguracion', () => {
  it('usa las direcciones locales por defecto', () => {
    expect(leerConfiguracion({ GESTOR_ID })).toEqual({
      pasarelaUrl: 'http://localhost:3000',
      datosUrl: 'http://localhost:3004',
      gestorId: GESTOR_ID,
    });
  });

  it('lee las direcciones de las variables de entorno', () => {
    expect(
      leerConfiguracion({
        GESTOR_ID,
        PASARELA_URL: 'http://pasarela:3000',
        DATOS_URL: 'http://datos-transportistas:3004',
      }),
    ).toEqual({
      pasarelaUrl: 'http://pasarela:3000',
      datosUrl: 'http://datos-transportistas:3004',
      gestorId: GESTOR_ID,
    });
  });

  it.each([undefined, '', 'murcia', `${GESTOR_ID}x`])(
    'falla si GESTOR_ID no es un UUID v4 (%s)',
    (valor) => {
      expect(() => leerConfiguracion({ GESTOR_ID: valor })).toThrow(
        'GESTOR_ID es obligatorio y debe ser un UUID v4',
      );
    },
  );
});
