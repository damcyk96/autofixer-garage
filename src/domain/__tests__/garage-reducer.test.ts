import { describe, expect, it } from '@jest/globals';
import { canUndo, garageReducer } from '@/domain/garage-reducer';
import { getSchedule } from '@/domain/schedule';

import { item, seedState, TODAY, TODAY_ISO } from '@/test/fixtures';

describe('garageReducer', () => {
  it('markReplaced resets the interval', () => {
    const state = garageReducer(seedState(), { type: 'markReplaced', itemId: 'engine-oil', today: TODAY_ISO, eventId: 'e1' });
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
      eventId: 'e1',
    });
    state = garageReducer(state, { type: 'markReplaced', itemId: 'front-brake-pads', today: TODAY_ISO, eventId: 'e2' });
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

  it('unknown item leaves state unchanged', () => {
    const before = seedState();
    expect(garageReducer(before, { type: 'markReplaced', itemId: 'nope', today: TODAY_ISO, eventId: 'e1' })).toBe(before);
  });
});

describe('service history', () => {
  it('records a replacement with date and mileage', () => {
    const before = seedState();
    const state = garageReducer(before, { type: 'markReplaced', itemId: 'engine-oil', today: TODAY_ISO, eventId: 'e1' });
    expect(state.history).toHaveLength(before.history.length + 1);
    expect(state.history.at(-1)).toMatchObject({
      id: 'e1',
      itemId: 'engine-oil',
      itemName: 'Olej i filtr oleju',
      type: 'replaced',
      date: TODAY_ISO,
      km: 141800,
    });
  });

  it('records inspection results', () => {
    const state = garageReducer(seedState(), {
      type: 'markInspected',
      itemId: 'front-brake-pads',
      result: 'needsReplacement',
      today: TODAY_ISO,
      eventId: 'e1',
    });
    expect(state.history.at(-1)?.type).toBe('checkedFlagged');
  });
});

describe('undo', () => {
  it('restores the item and removes the event', () => {
    const before = seedState();
    const marked = garageReducer(before, { type: 'markReplaced', itemId: 'engine-oil', today: TODAY_ISO, eventId: 'e1' });
    const undone = garageReducer(marked, { type: 'undoEvent', eventId: 'e1' });
    expect(item(undone, 'engine-oil')).toEqual(item(before, 'engine-oil'));
    expect(undone.history).toEqual(before.history);
  });

  it('restores a flagged inspection to its previous state', () => {
    const before = seedState();
    const flagged = garageReducer(before, {
      type: 'markInspected',
      itemId: 'front-brake-pads',
      result: 'needsReplacement',
      today: TODAY_ISO,
      eventId: 'e1',
    });
    const undone = garageReducer(flagged, { type: 'undoEvent', eventId: 'e1' });
    expect(getSchedule(item(undone, 'front-brake-pads'), undone.vehicle, TODAY).status).toBe(
      getSchedule(item(before, 'front-brake-pads'), before.vehicle, TODAY).status,
    );
  });

  it('only the latest event of an item can be undone', () => {
    let state = garageReducer(seedState(), { type: 'markReplaced', itemId: 'engine-oil', today: TODAY_ISO, eventId: 'e1' });
    state = garageReducer(state, { type: 'markReplaced', itemId: 'engine-oil', today: TODAY_ISO, eventId: 'e2' });
    expect(canUndo(state, 'e1')).toBe(false);
    expect(garageReducer(state, { type: 'undoEvent', eventId: 'e1' })).toBe(state);
    expect(canUndo(state, 'e2')).toBe(true);
  });

  it('imported history without a snapshot cannot be undone', () => {
    const state = seedState();
    const imported = state.history[0];
    expect(imported).toBeDefined();
    expect(canUndo(state, imported!.id)).toBe(false);
  });
});

describe('custom items', () => {
  const washer = {
    ...seedState().items[0]!,
    id: 'custom-washer',
    name: 'Płyn do spryskiwaczy',
    custom: true,
    intervalKm: undefined,
    intervalMonths: 1,
  };

  it('adds and removes an item', () => {
    const added = garageReducer(seedState(), { type: 'addItem', item: washer });
    expect(item(added, 'custom-washer').name).toBe('Płyn do spryskiwaczy');
    const removed = garageReducer(added, { type: 'removeItem', itemId: 'custom-washer' });
    expect(removed.items.some((i) => i.id === 'custom-washer')).toBe(false);
  });

  it('ignores a duplicate id', () => {
    const added = garageReducer(seedState(), { type: 'addItem', item: washer });
    expect(garageReducer(added, { type: 'addItem', item: washer })).toBe(added);
  });
});

describe('appearance', () => {
  it('changes paint and body', () => {
    const state = garageReducer(seedState(), { type: 'updateAppearance', paint: '#9E2F2A', body: 'estate' });
    expect(state.vehicle.paint).toBe('#9E2F2A');
    expect(state.vehicle.body).toBe('estate');
  });

  it('changes only what is given', () => {
    const before = seedState();
    const state = garageReducer(before, { type: 'updateAppearance', body: 'suv' });
    expect(state.vehicle.paint).toBe(before.vehicle.paint);
    expect(state.vehicle.body).toBe('suv');
  });

  it('rejects a malformed colour', () => {
    const before = seedState();
    expect(garageReducer(before, { type: 'updateAppearance', paint: 'red' })).toBe(before);
  });

  it('returns the same state when nothing changes', () => {
    const before = seedState();
    expect(garageReducer(before, { type: 'updateAppearance', paint: before.vehicle.paint })).toBe(before);
  });
});
