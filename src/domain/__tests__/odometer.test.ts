import { describe, expect, it } from '@jest/globals';

import { garageReducer } from '@/domain/garage-reducer';
import { MAX_ODOMETER_JUMP_KM, odometerFloor, parseOdometerInput } from '@/domain/odometer';
import { seedState, TODAY_ISO } from '@/test/fixtures';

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

describe('correcting a typo', () => {
  it('accepts a reading below the current one but not below the floor', () => {
    expect(parseOdometerInput('141800', 151800, 140000)).toEqual({ ok: true, km: 141800 });
    expect(parseOdometerInput('139999', 151800, 140000)).toEqual({ ok: false, error: 'lower' });
  });
});

describe('odometerFloor', () => {
  it('is the highest mileage the car has on record', () => {
    const state = seedState();
    const recorded = [
      ...state.items.flatMap((i) => [i.lastReplacedKm, i.lastCheckedKm ?? 0]),
      ...state.history.map((e) => e.km),
    ];
    expect(odometerFloor(state)).toBe(Math.max(...recorded));
    expect(odometerFloor(state)).toBeLessThan(state.vehicle.odometerKm);
  });

  it('includes a service logged after a mistyped reading', () => {
    const typo = garageReducer(seedState(), { type: 'updateOdometer', km: 151800 });
    const logged = garageReducer(typo, { type: 'markReplaced', itemId: 'engine-oil', today: TODAY_ISO, eventId: 'e' });
    expect(odometerFloor(logged)).toBe(151800);
  });
});

describe('updateOdometer', () => {
  it('lets the driver fix a mistyped reading', () => {
    const typo = garageReducer(seedState(), { type: 'updateOdometer', km: 151800 });
    const fixed = garageReducer(typo, { type: 'updateOdometer', km: 141800 });
    expect(fixed.vehicle.odometerKm).toBe(141800);
  });

  it('never goes below the recorded floor', () => {
    const state = seedState();
    expect(garageReducer(state, { type: 'updateOdometer', km: odometerFloor(state) - 1 })).toBe(state);
  });
});
