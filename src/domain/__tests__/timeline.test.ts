import { describe, expect, it } from '@jest/globals';

import { garageReducer } from '@/domain/garage-reducer';
import { getSchedules } from '@/domain/schedule';
import { getTimeline } from '@/domain/timeline';
import { seedState, TODAY, TODAY_ISO } from '@/test/fixtures';

describe('getTimeline', () => {
  it('spans the horizon in km and orders upcoming replacements', () => {
    const state = seedState();
    const t = getTimeline(getSchedules(state, TODAY), state.vehicle, TODAY, 12);
    expect(t.spanKm).toBe(16800);
    expect(t.marks[0]).toMatchObject({ itemId: 'engine-oil', kmAhead: 1200 });
    expect(t.marks.map((m) => m.itemId)).not.toContain('front-brake-pads');
    t.marks.forEach((m) => {
      expect(m.kmAhead).toBeGreaterThanOrEqual(0);
      expect(m.kmAhead).toBeLessThanOrEqual(t.spanKm);
    });
  });

  it('3-month horizon keeps only near items', () => {
    const state = seedState();
    const t = getTimeline(getSchedules(state, TODAY), state.vehicle, TODAY, 3);
    expect(t.spanKm).toBe(4200);
    expect(t.marks.map((m) => m.itemId)).toEqual(['engine-oil', 'air-filter', 'brake-fluid']);
  });

  it('flagged inspection appears at 0 km', () => {
    const state = garageReducer(seedState(), {
      type: 'markInspected',
      itemId: 'front-brake-pads',
      result: 'needsReplacement',
      today: TODAY_ISO, eventId: 'e',
    });
    const t = getTimeline(getSchedules(state, TODAY), state.vehicle, TODAY, 12);
    expect(t.marks[0]).toMatchObject({ itemId: 'front-brake-pads', kmAhead: 0 });
  });
});
