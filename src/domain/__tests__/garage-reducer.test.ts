import { describe, expect, it } from '@jest/globals';
import { garageReducer } from '@/domain/garage-reducer';
import { getSchedule } from '@/domain/schedule';

import { item, seedState, TODAY, TODAY_ISO } from '@/test/fixtures';

describe('garageReducer', () => {
  it('markReplaced resets the interval', () => {
    const state = garageReducer(seedState(), { type: 'markReplaced', itemId: 'engine-oil', today: TODAY_ISO });
    const oil = item(state, 'engine-oil');
    expect(oil.lastReplacedKm).toBe(141800);
    expect(oil.lastReplacedDate).toBe(TODAY_ISO);
    expect(getSchedule(oil, state.vehicle, TODAY).kmLeft).toBe(15000);
  });

  it('markReplaced clears a flagged inspection', () => {
    let state = garageReducer(seedState(), {
      type: 'markInspected',
      itemId: 'front-brake-pads',
      result: 'needsReplacement',
      today: TODAY_ISO,
    });
    state = garageReducer(state, { type: 'markReplaced', itemId: 'front-brake-pads', today: TODAY_ISO });
    const pads = item(state, 'front-brake-pads');
    expect(pads.replacementFlagged).toBe(false);
    expect(getSchedule(pads, state.vehicle, TODAY).status).toBe('ok');
  });

  it('odometer cannot go backwards', () => {
    const before = seedState();
    const after = garageReducer(before, { type: 'updateOdometer', km: 100000 });
    expect(after).toBe(before);
  });

  it('odometer moves forward', () => {
    const state = garageReducer(seedState(), { type: 'updateOdometer', km: 142500 });
    expect(state.vehicle.odometerKm).toBe(142500);
  });

  it('reset replaces the whole state', () => {
    const changed = garageReducer(seedState(), { type: 'markReplaced', itemId: 'engine-oil', today: TODAY_ISO });
    const fresh = seedState();
    expect(garageReducer(changed, { type: 'reset', state: fresh })).toBe(fresh);
  });

  it('unknown item leaves state unchanged', () => {
    const before = seedState();
    expect(garageReducer(before, { type: 'markReplaced', itemId: 'nope', today: TODAY_ISO })).toBe(before);
  });
});
