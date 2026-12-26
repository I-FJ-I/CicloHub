import { LIMITE_ESTACIONES_PLAN_BASICO, PoliticaPlan } from './plan';

describe('PoliticaPlan', () => {
  it('el plan Básico permite la estación 10 (tiene 9)', () => {
    expect(
      PoliticaPlan.permiteNuevaEstacion(
        'BASICO',
        LIMITE_ESTACIONES_PLAN_BASICO - 1,
      ),
    ).toBe(true);
  });

  it('el plan Básico no permite la estación 11 (tiene 10)', () => {
    expect(
      PoliticaPlan.permiteNuevaEstacion(
        'BASICO',
        LIMITE_ESTACIONES_PLAN_BASICO,
      ),
    ).toBe(false);
  });

  it('el plan Premium no tiene límite', () => {
    expect(PoliticaPlan.permiteNuevaEstacion('PREMIUM', 1000)).toBe(true);
  });

  it('el máximo del plan Básico es 10', () => {
    expect(PoliticaPlan.maximoEstaciones('BASICO')).toBe(10);
  });

  it('el plan Premium no tiene máximo (null)', () => {
    expect(PoliticaPlan.maximoEstaciones('PREMIUM')).toBeNull();
  });
});
