import { garageReducer } from './garage-reducer';
import type { FleetAction, FleetState, GarageState } from './types';

export function activeCar(fleet: FleetState): GarageState {
  return fleet.cars.find((c) => c.vehicle.id === fleet.activeCarId) ?? fleet.cars[0]!;
}

/** Several cars, one active. Garage actions are delegated to the active car. */
export function fleetReducer(state: FleetState, action: FleetAction): FleetState {
  switch (action.type) {
    case 'selectCar':
      if (action.carId === state.activeCarId || !state.cars.some((c) => c.vehicle.id === action.carId)) return state;
      return { ...state, activeCarId: action.carId };
    case 'reset':
      return action.state;
    default: {
      const current = activeCar(state);
      const next = garageReducer(current, action);
      if (next === current) return state;
      return { ...state, cars: state.cars.map((c) => (c === current ? next : c)) };
    }
  }
}
