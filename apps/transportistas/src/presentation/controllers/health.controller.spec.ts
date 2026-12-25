import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('devuelve el estado UP', () => {
    expect(new HealthController().check()).toEqual({ status: 'UP' });
  });
});
