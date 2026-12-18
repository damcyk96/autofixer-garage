import { describe, expect, it } from '@jest/globals';

import { MAX_ODOMETER_JUMP_KM, parseOdometerInput } from '@/domain/odometer';

describe('parseOdometerInput', () => {
  it('accepts a higher reading with spaces', () => {
    expect(parseOdometerInput('142 500', 141800)).toEqual({ ok: true, km: 142500 });
  });

  it('accepts the same reading', () => {
    expect(parseOdometerInput('141800', 141800)).toEqual({ ok: true, km: 141800 });
  });

  it('rejects a lower reading', () => {
    expect(parseOdometerInput('140000', 141800)).toEqual({ ok: false, error: 'lower' });
  });

  it('rejects empty or non-numeric input', () => {
    expect(parseOdometerInput('', 141800)).toEqual({ ok: false, error: 'empty' });
    expect(parseOdometerInput('abc', 141800)).toEqual({ ok: false, error: 'empty' });
  });

  it('rejects an implausible jump', () => {
    expect(parseOdometerInput(String(141800 + MAX_ODOMETER_JUMP_KM + 1), 141800)).toEqual({
      ok: false,
      error: 'tooHigh',
    });
  });
});
