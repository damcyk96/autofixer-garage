import { odometerFloor } from './odometer';
import type { GarageAction, GarageState, ItemProgress, ServiceEvent, ServiceEventType, ServiceItem } from './types';

function updateItem(state: GarageState, itemId: string, update: (item: ServiceItem) => ServiceItem): GarageState {
  if (!state.items.some((i) => i.id === itemId)) return state;
  return { ...state, items: state.items.map((i) => (i.id === itemId ? update(i) : i)) };
}

function progressOf(item: ServiceItem): ItemProgress {
  return {
    lastReplacedKm: item.lastReplacedKm,
    lastReplacedDate: item.lastReplacedDate,
    lastCheckedKm: item.lastCheckedKm,
    lastCheckedDate: item.lastCheckedDate,
    replacementFlagged: item.replacementFlagged,
  };
}

/** Applies a change to an item and appends a history event that remembers the item's previous state. */
function record(
  state: GarageState,
  itemId: string,
  event: { id: string; type: ServiceEventType; date: string },
  update: (item: ServiceItem) => ServiceItem,
): GarageState {
  const target = state.items.find((i) => i.id === itemId);
  if (!target) return state;
  const entry: ServiceEvent = {
    ...event,
    itemId,
    itemName: target.name,
    km: state.vehicle.odometerKm,
    previous: progressOf(target),
  };
  return { ...updateItem(state, itemId, update), history: [...state.history, entry] };
}

/**
 * An event can be undone if it carries a snapshot, its item still exists,
 * and nothing newer happened to that item (otherwise undoing would rewrite later history).
 */
export function canUndo(state: GarageState, eventId: string): boolean {
  const event = state.history.find((e) => e.id === eventId);
  if (!event?.previous) return false;
  if (!state.items.some((i) => i.id === event.itemId)) return false;
  const latest = state.history.findLast((e) => e.itemId === event.itemId);
  return latest?.id === eventId;
}

export function garageReducer(state: GarageState, action: GarageAction): GarageState {
  switch (action.type) {
    case 'markReplaced': {
      const km = state.vehicle.odometerKm;
      return record(state, action.itemId, { id: action.eventId, type: 'replaced', date: action.today }, (item) => ({
        ...item,
        lastReplacedKm: km,
        lastReplacedDate: action.today,
        lastCheckedKm: undefined,
        lastCheckedDate: undefined,
        replacementFlagged: false,
      }));
    }
    case 'markInspected': {
      const km = state.vehicle.odometerKm;
      const flagged = action.result === 'needsReplacement';
      return record(
        state,
        action.itemId,
        { id: action.eventId, type: flagged ? 'checkedFlagged' : 'checkedOk', date: action.today },
        (item) => ({ ...item, lastCheckedKm: km, lastCheckedDate: action.today, replacementFlagged: flagged }),
      );
    }
    case 'undoEvent': {
      if (!canUndo(state, action.eventId)) return state;
      const event = state.history.find((e) => e.id === action.eventId)!;
      const restored = updateItem(state, event.itemId, (item) => ({ ...item, ...event.previous }));
      return { ...restored, history: state.history.filter((e) => e.id !== action.eventId) };
    }
    case 'updateOdometer': {
      const { km } = action;
      const rounded = Math.round(km);
      // Lower readings are allowed down to the last recorded service, so a typo can be fixed.
      if (!Number.isFinite(km) || rounded < odometerFloor(state) || rounded === state.vehicle.odometerKm) return state;
      return { ...state, vehicle: { ...state.vehicle, odometerKm: rounded } };
    }
    case 'updateAppearance': {
      const { paint, body } = action;
      if (paint !== undefined && !/^#[0-9A-Fa-f]{6}$/.test(paint)) return state;
      const next = { ...state.vehicle, ...(paint !== undefined && { paint }), ...(body !== undefined && { body }) };
      if (next.paint === state.vehicle.paint && next.body === state.vehicle.body) return state;
      return { ...state, vehicle: next };
    }
    case 'addItem':
      if (state.items.some((i) => i.id === action.item.id)) return state;
      return { ...state, items: [...state.items, action.item] };
    case 'removeItem':
      if (!state.items.some((i) => i.id === action.itemId)) return state;
      return { ...state, items: state.items.filter((i) => i.id !== action.itemId) };
  }
}
