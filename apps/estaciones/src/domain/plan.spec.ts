import { PoliticaPlan } from './plan';

describe('PoliticaPlan', () => {
  it('el máximo del plan Básico es 10', () => {
    expect(PoliticaPlan.maximoEstaciones('BASICO')).toBe(10);
  });

  it('el plan Premium no tiene máximo (null)', () => {
    expect(PoliticaPlan.maximoEstaciones('PREMIUM')).toBeNull();
  });
});
