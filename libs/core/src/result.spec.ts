import { err, ok } from './result';

describe('Result', () => {
  it('ok envuelve un valor', () => {
    const r = ok(42);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toBe(42);
  });

  it('err envuelve un error', () => {
    const r = err('LIMITE_PLAN_ALCANZADO');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe('LIMITE_PLAN_ALCANZADO');
  });
});
