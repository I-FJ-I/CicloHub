import {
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
  ])('%o lleva su código y su mensaje', (error, codigo, mensaje) => {
    expect(error.codigo).toBe(codigo);
    expect(error.mensaje).toBe(mensaje);
  });
});
