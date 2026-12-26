import { PoliticaPlan } from './plan';

describe('PoliticaPlan', () => {
  it('el máximo del plan Básico es 10', () => {
    expect(PoliticaPlan.maximoEstaciones('BASICO')).toBe(10);
  });

  it('el plan Premium no tiene máximo (null)', () => {
    expect(PoliticaPlan.maximoEstaciones('PREMIUM')).toBeNull();
  });

  it('el máximo de bicicletas del plan Básico es 100', () => {
    expect(PoliticaPlan.maximoBicicletas('BASICO')).toBe(100);
  });

  it('el plan Premium no tiene máximo de bicicletas (null)', () => {
    expect(PoliticaPlan.maximoBicicletas('PREMIUM')).toBeNull();
  });
});
