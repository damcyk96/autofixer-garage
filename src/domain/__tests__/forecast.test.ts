import { describe, expect, it } from '@jest/globals';
import { getForecast, getForecastItems } from '@/domain/forecast';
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

describe('getForecastItems', () => {
  it('lists each replacement in the horizon, soonest first', () => {
    const items = getForecastItems(seedState(), TODAY, 3);
    expect(items.map((i) => i.itemId)).toEqual(['engine-oil', 'air-filter', 'brake-fluid']);
    expect(items[0]).toMatchObject({ name: 'Olej i filtr oleju', count: 1, parts: { min: 180, max: 220 }, service: { min: 280, max: 340 } });
  });

  it('adds up to the forecast totals', () => {
    const state = seedState();
    const items = getForecastItems(state, TODAY, 12);
    const total = getForecast(state, TODAY, 12);
    expect(items.reduce((n, i) => n + i.count, 0)).toBe(total.replacements);
    expect(items.reduce((n, i) => n + i.parts.min, 0)).toBe(total.parts.min);
    expect(items.reduce((n, i) => n + i.service.max, 0)).toBe(total.service.max);
  });

  it('counts repeats of the same item once with a count', () => {
    const oil = getForecastItems(seedState(), TODAY, 12).find((i) => i.itemId === 'engine-oil');
    expect(oil?.count).toBe(2);
    expect(oil?.parts).toEqual({ min: 360, max: 440 });
  });
});
