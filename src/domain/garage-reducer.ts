import type { GarageAction, GarageState, ServiceItem } from './types';

function updateItem(state: GarageState, itemId: string, update: (item: ServiceItem) => ServiceItem): GarageState {
  if (!state.items.some((i) => i.id === itemId)) return state;
  return { ...state, items: state.items.map((i) => (i.id === itemId ? update(i) : i)) };
}

export function garageReducer(state: GarageState, action: GarageAction): GarageState {
  switch (action.type) {
    case 'markReplaced': {
      const km = state.vehicle.odometerKm;
      return updateItem(state, action.itemId, (item) => ({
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
      return updateItem(state, action.itemId, (item) => ({
        ...item,
        lastCheckedKm: km,
        lastCheckedDate: action.today,
        replacementFlagged: action.result === 'needsReplacement',
      }));
    }
    case 'updateOdometer': {
      const { km } = action;
      if (!Number.isFinite(km) || km < state.vehicle.odometerKm) return state;
      return { ...state, vehicle: { ...state.vehicle, odometerKm: Math.round(km) } };
    }
    case 'reset':
      return action.state;
  }
}
