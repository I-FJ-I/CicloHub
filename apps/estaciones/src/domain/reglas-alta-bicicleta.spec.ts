import { Bicicleta } from './aggregates/bicicleta';
import {
  CodigoBicicletaRepetidoError,
  EstacionNoEncontradaError,
  EstacionSinHuecosError,
  LimiteBicicletasAlcanzadoError,
} from './errores';
import { comprobarAltaBicicleta, SituacionAlta } from './reglas-alta-bicicleta';

const ESTACION = '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d';

const bicicleta = (): Bicicleta => {
  const r = Bicicleta.crear({
    gestorId: '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b',
    codigo: 'MU-001',
    modelo: 'Urbana 3',
    estacionId: ESTACION,
  });
  if (!r.ok) throw new Error('bicicleta de prueba inválida');
  return r.value;
};

const comprobar = (cambios: Partial<SituacionAlta> = {}) =>
  comprobarAltaBicicleta(bicicleta(), {
    capacidadEstacion: 20,
    codigoRepetido: false,
    limiteBicicletas: 100,
    bicicletasDelGestor: 0,
    bicicletasEnEstacion: 0,
    ...cambios,
  });

describe('comprobarAltaBicicleta', () => {
  it.each<[string, Partial<SituacionAlta>]>([
    ['sin bicicletas previas', {}],
    ['la número 100 del plan Básico', { bicicletasDelGestor: 99 }],
    [
      'más de 100 si no hay límite',
      { limiteBicicletas: null, bicicletasDelGestor: 500 },
    ],
    ['el último hueco de la estación', { bicicletasEnEstacion: 19 }],
  ])('permite %s', (_caso, cambios) => {
    expect(comprobar(cambios)).toEqual({ ok: true, value: undefined });
  });

  it('rechaza una estación que no existe', () => {
    const r = comprobar({ capacidadEstacion: null });

    expect(!r.ok && r.error).toEqual(new EstacionNoEncontradaError(ESTACION));
  });

  it('rechaza un código repetido', () => {
    const r = comprobar({ codigoRepetido: true });

    expect(!r.ok && r.error).toEqual(
      new CodigoBicicletaRepetidoError('MU-001'),
    );
  });

  it('rechaza la número 101 del plan Básico', () => {
    const r = comprobar({ bicicletasDelGestor: 100 });

    expect(!r.ok && r.error).toEqual(new LimiteBicicletasAlcanzadoError(100));
  });

  it('rechaza una estación llena', () => {
    const r = comprobar({ bicicletasEnEstacion: 20 });

    expect(!r.ok && r.error).toEqual(new EstacionSinHuecosError(ESTACION));
  });

  it('si fallan varias reglas, el orden es estación, código, límite y huecos', () => {
    const todoMal: SituacionAlta = {
      capacidadEstacion: null,
      codigoRepetido: true,
      limiteBicicletas: 100,
      bicicletasDelGestor: 100,
      bicicletasEnEstacion: 20,
    };
    const codigoDe = (cambios: Partial<SituacionAlta>) => {
      const r = comprobar({ ...todoMal, ...cambios });
      return r.ok ? null : r.error.codigo;
    };

    expect([
      codigoDe({}),
      codigoDe({ capacidadEstacion: 20 }),
      codigoDe({ capacidadEstacion: 20, codigoRepetido: false }),
      codigoDe({
        capacidadEstacion: 20,
        codigoRepetido: false,
        bicicletasDelGestor: 99,
      }),
    ]).toEqual([
      'ESTACION_NO_ENCONTRADA',
      'CODIGO_BICICLETA_REPETIDO',
      'LIMITE_BICICLETAS_ALCANZADO',
      'ESTACION_SIN_HUECOS',
    ]);
  });
});
