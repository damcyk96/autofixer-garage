import { describe, expect, it } from '@jest/globals';
import { getForecast } from '@/domain/forecast';
import { garageReducer } from '@/domain/garage-reducer';

import { item, seedState, TODAY, TODAY_ISO } from '@/test/fixtures';

describe('getForecast', () => {
  it('3-month horizon counts oil, air filter and brake fluid', () => {
    const f = getForecast(seedState(), TODAY, 3);
    expect(f.replacements).toBe(3);
    // standard tiers: oil 180–220, air 80–110, brake fluid 45–60
    expect(f.parts).toEqual({ min: 305, max: 390 });
    // + labour: oil 100–120, air 30–50, brake fluid 120–160
    expect(f.service).toEqual({ min: 555, max: 720 });
  });

  it('oil occurs twice in 12 months', () => {
    const base = seedState();
    const onlyOil = { ...base, items: [item(base, 'engine-oil')] };
    const f = getForecast(onlyOil, TODAY, 12);
    expect(f.replacements).toBe(2);
    expect(f.parts).toEqual({ min: 360, max: 440 });
  });

  it('forecast excludes unflagged inspect items', () => {
    const base = seedState();
    const onlyPads = { ...base, items: [item(base, 'front-brake-pads')] };
    expect(getForecast(onlyPads, TODAY, 12).replacements).toBe(0);
  });

  it('flagged pads enter the forecast', () => {
    const state = garageReducer(seedState(), {
      type: 'markInspected',
      itemId: 'front-brake-pads',
      result: 'needsReplacement',
      today: TODAY_ISO, eventId: 'e',
    });
    const f = getForecast(state, TODAY, 3);
    expect(f.replacements).toBe(4);
    expect(f.parts).toEqual({ min: 455, max: 600 });
  });
});
