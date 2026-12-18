import { describe, expect, it } from '@jest/globals';
import { activeCar, fleetReducer } from '@/domain/fleet-reducer';

import { seedFleet, TODAY_ISO } from '@/test/fixtures';

describe('fleetReducer', () => {
  it('has at least two cars in the sample data', () => {
    expect(seedFleet().cars.length).toBeGreaterThanOrEqual(2);
  });

  it('applies garage actions to the active car only', () => {
    const fleet = seedFleet();
    const other = fleet.cars[1]!;
    const next = fleetReducer(fleet, { type: 'updateOdometer', km: activeCar(fleet).vehicle.odometerKm + 500 });
    expect(activeCar(next).vehicle.odometerKm).toBe(activeCar(fleet).vehicle.odometerKm + 500);
    expect(next.cars[1]).toBe(other);
  });

  it('switches the active car', () => {
    const fleet = seedFleet();
    const second = fleet.cars[1]!.vehicle.id;
    const next = fleetReducer(fleet, { type: 'selectCar', carId: second });
    expect(activeCar(next).vehicle.id).toBe(second);
  });

  it('ignores an unknown car', () => {
    const fleet = seedFleet();
    expect(fleetReducer(fleet, { type: 'selectCar', carId: 'nope' })).toBe(fleet);
  });

  it('returns the same state when the car did not change', () => {
    const fleet = seedFleet();
    expect(fleetReducer(fleet, { type: 'markReplaced', itemId: 'nope', today: TODAY_ISO, eventId: 'e1' })).toBe(fleet);
  });

  it('reset replaces the whole fleet', () => {
    const fresh = seedFleet();
    const changed = fleetReducer(seedFleet(), { type: 'updateOdometer', km: 999999 });
    expect(fleetReducer(changed, { type: 'reset', state: fresh })).toBe(fresh);
  });
});
