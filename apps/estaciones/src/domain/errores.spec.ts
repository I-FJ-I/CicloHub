import {
  BicicletaIdInvalidoError,
  BicicletaNoEncontradaError,
  CodigoBicicletaCaracteresInvalidosError,
  CodigoBicicletaDemasiadoLargoError,
  CodigoBicicletaRepetidoError,
  CodigoBicicletaVacioError,
  EstacionSinHuecosError,
  EstadoBicicletaInvalidoError,
  LimiteBicicletasAlcanzadoError,
  ModeloBicicletaDemasiadoLargoError,
  ModeloBicicletaVacioError,
  CapacidadInvalidaError,
  DisponibilidadNoCalculadaError,
  EstacionIdInvalidoError,
  EstacionNoEncontradaError,
  GestorIdInvalidoError,
  LatitudInvalidaError,
  LimitePlanAlcanzadoError,
  LongitudInvalidaError,
  NombreEstacionDemasiadoLargoError,
  NombreEstacionVacioError,
} from './errores';

// El código y el mensaje llegan al cliente a través de la pasarela: son parte
// del contrato, así que se comprueban literalmente.
describe('Errores de dominio de estaciones', () => {
  it.each([
    [
      new GestorIdInvalidoError('murcia'),
      'GESTOR_ID_INVALIDO',
      'El identificador del gestor debe ser un UUID v4: murcia',
    ],
    [
      new EstacionIdInvalidoError('abc'),
      'ESTACION_ID_INVALIDO',
      'El identificador de la estación debe ser un UUID v4: abc',
    ],
    [
      new EstacionNoEncontradaError('abc'),
      'ESTACION_NO_ENCONTRADA',
      'No existe la estación abc',
    ],
    [
      new NombreEstacionVacioError(),
      'NOMBRE_VACIO',
      'El nombre de la estación no puede estar vacío',
    ],
    [
      new NombreEstacionDemasiadoLargoError(101, 100),
      'NOMBRE_DEMASIADO_LARGO',
      'El nombre de la estación tiene 101 caracteres y el máximo es 100',
    ],
    [
      new CapacidadInvalidaError(0),
      'CAPACIDAD_INVALIDA',
      'La capacidad debe ser un entero positivo: 0',
    ],
    [
      new LatitudInvalidaError(100),
      'LATITUD_INVALIDA',
      'La latitud debe estar entre -90 y 90: 100',
    ],
    [
      new LongitudInvalidaError(200),
      'LONGITUD_INVALIDA',
      'La longitud debe estar entre -180 y 180: 200',
    ],
    [
      new LimitePlanAlcanzadoError('BASICO', 10),
      'LIMITE_PLAN_ALCANZADO',
      'El plan BASICO permite como máximo 10 estaciones',
    ],
    [
      new DisponibilidadNoCalculadaError('abc'),
      'DISPONIBILIDAD_NO_CALCULADA',
      'La disponibilidad de la estación abc aún no está calculada',
    ],
    [
      new BicicletaIdInvalidoError('abc'),
      'BICICLETA_ID_INVALIDO',
      'El identificador de la bicicleta debe ser un UUID v4: abc',
    ],
    [
      new BicicletaNoEncontradaError('abc'),
      'BICICLETA_NO_ENCONTRADA',
      'No existe la bicicleta abc',
    ],
    [
      new CodigoBicicletaVacioError(),
      'CODIGO_BICICLETA_VACIO',
      'El código de la bicicleta no puede estar vacío',
    ],
    [
      new CodigoBicicletaDemasiadoLargoError(21, 20),
      'CODIGO_BICICLETA_DEMASIADO_LARGO',
      'El código de la bicicleta tiene 21 caracteres y el máximo es 20',
    ],
    [
      new CodigoBicicletaCaracteresInvalidosError('MU 1'),
      'CODIGO_BICICLETA_CARACTERES_INVALIDOS',
      'El código de la bicicleta solo admite letras sin tilde, números y guiones: MU 1',
    ],
    [
      new CodigoBicicletaRepetidoError('MU-001'),
      'CODIGO_BICICLETA_REPETIDO',
      'Ya existe una bicicleta con el código MU-001',
    ],
    [
      new ModeloBicicletaVacioError(),
      'MODELO_BICICLETA_VACIO',
      'El modelo de la bicicleta no puede estar vacío',
    ],
    [
      new ModeloBicicletaDemasiadoLargoError(101, 100),
      'MODELO_BICICLETA_DEMASIADO_LARGO',
      'El modelo de la bicicleta tiene 101 caracteres y el máximo es 100',
    ],
    [
      new EstadoBicicletaInvalidoError('ROTA'),
      'ESTADO_BICICLETA_INVALIDO',
      'El estado de la bicicleta no es válido: ROTA',
    ],
    [
      new LimiteBicicletasAlcanzadoError(100),
      'LIMITE_BICICLETAS_ALCANZADO',
      'El plan del gestor permite como máximo 100 bicicletas',
    ],
    [
      new EstacionSinHuecosError('abc'),
      'ESTACION_SIN_HUECOS',
      'La estación abc no tiene huecos libres',
    ],
  ])('%o lleva su código y su mensaje', (error, codigo, mensaje) => {
    expect(error.codigo).toBe(codigo);
    expect(error.mensaje).toBe(mensaje);
  });
});
