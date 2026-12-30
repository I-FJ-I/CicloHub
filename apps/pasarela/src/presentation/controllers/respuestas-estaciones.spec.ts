import { ServiceUnavailableException } from '@nestjs/common';
import { aExcepcionHttp, pedir } from './respuestas-estaciones';

describe('aExcepcionHttp', () => {
  it.each([
    ['ESTACION_NO_ENCONTRADA', 404],
    ['DISPONIBILIDAD_NO_CALCULADA', 404],
    ['BICICLETA_NO_ENCONTRADA', 404],
    ['LIMITE_PLAN_ALCANZADO', 409],
    ['CODIGO_BICICLETA_REPETIDO', 409],
    ['LIMITE_BICICLETAS_ALCANZADO', 409],
    ['ESTACION_SIN_HUECOS', 409],
    ['CODIGO_BICICLETA_VACIO', 400],
  ])('%s → %i con su mensaje', (codigo, estado) => {
    const excepcion = aExcepcionHttp({ codigo, mensaje: 'motivo' });

    expect(excepcion.getStatus()).toBe(estado);
    expect(excepcion.message).toBe('motivo');
  });
});

describe('pedir', () => {
  it('si estaciones no contesta → 503', async () => {
    await expect(
      pedir(Promise.reject(new Error('timeout'))),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
