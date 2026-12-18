import { describe, expect, it } from '@jest/globals';
import { garageReducer } from '@/domain/garage-reducer';
import { getAttentionCount, getNextStep, getSchedule, getSchedules } from '@/domain/schedule';

import { item, seedState, TODAY, TODAY_ISO, ymd } from '@/test/fixtures';

describe('getSchedule — replace items', () => {
  it('oil is due by km', () => {
    const state = seedState();
    const s = getSchedule(item(state, 'engine-oil'), state.vehicle, TODAY);
    expect(s.kmLeft).toBe(1200);
    expect(s.trigger).toBe('km');
    expect(s.status).toBe('soon');
  });

  it('brake fluid is due by time', () => {
    const state = seedState();
    const s = getSchedule(item(state, 'brake-fluid'), state.vehicle, TODAY);
    expect(ymd(s.dueDate)).toBe('2027-03-01');
    expect(s.trigger).toBe('time');
    expect(s.status).toBe('ok');
  });

  it('zero avg monthly km falls back to time', () => {
    const state = seedState();
    const vehicle = { ...state.vehicle, avgMonthlyKm: 0 };
    const s = getSchedule(item(state, 'engine-oil'), vehicle, TODAY);
    expect(s.trigger).toBe('time');
    expect(ymd(s.dueDate)).toBe('2027-06-01');
    expect(Number.isNaN(s.dueDate?.getTime())).toBe(false);
  });

  it('passed interval is overdue', () => {
    const state = seedState();
    const vehicle = { ...state.vehicle, odometerKm: 144000 };
    const s = getSchedule(item(state, 'engine-oil'), vehicle, TODAY);
    expect(s.status).toBe('overdue');
    expect(s.kmLeft).toBe(-1000);
  });
});

describe('getSchedule — inspect items', () => {
  it('pads need a check, not a replacement', () => {
    const state = seedState();
    const s = getSchedule(item(state, 'front-brake-pads'), state.vehicle, TODAY);
    expect(s.status).toBe('checkDue');
    expect(s.dueDate).toBeNull();
    expect(s.kmSinceReplaced).toBe(37800);
  });

  it('pads checked ok are ok', () => {
    const state = garageReducer(seedState(), {
      type: 'markInspected',
      itemId: 'front-brake-pads',
      result: 'ok',
      today: TODAY_ISO, eventId: 'e',
    });
    const s = getSchedule(item(state, 'front-brake-pads'), state.vehicle, TODAY);
    expect(s.status).toBe('ok');
    expect(s.kmLeft).toBe(15000);
  });

  it('flagged pads become the next step', () => {
    const state = garageReducer(seedState(), {
      type: 'markInspected',
      itemId: 'front-brake-pads',
      result: 'needsReplacement',
      today: TODAY_ISO, eventId: 'e',
    });
    const next = getNextStep(getSchedules(state, TODAY));
    expect(next?.item.id).toBe('front-brake-pads');
    expect(next?.status).toBe('flagged');
  });
});

describe('ordering and summary', () => {
  it('next step is the most urgent item', () => {
    const schedules = getSchedules(seedState(), TODAY);
    expect(getNextStep(schedules)?.item.id).toBe('engine-oil');
    expect(getAttentionCount(schedules)).toBe(2); // oil soon + pads check
  });

  it('all items ok yields null next step', () => {
    const base = seedState();
    const state = { ...base, items: [item(base, 'brake-fluid')] };
    const schedules = getSchedules(state, TODAY);
    expect(getNextStep(schedules)).toBeNull();
    expect(getAttentionCount(schedules)).toBe(0);
  });
});
