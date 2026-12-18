import Storage from 'expo-sqlite/kv-store';

import type { FleetState, GarageState } from '@/domain/types';

/** Bump when the stored shape or the seed changes, so old data is discarded instead of misread. */
const KEY = 'garage-fleet:v3';

function isGarageState(value: unknown): value is GarageState {
  if (!value || typeof value !== 'object') return false;
  const v = value as Partial<GarageState>;
  return (
    typeof v.vehicle === 'object' &&
    v.vehicle !== null &&
    typeof v.vehicle.odometerKm === 'number' &&
    Array.isArray(v.items) &&
    Array.isArray(v.history) &&
    v.items.every((i) => typeof i?.id === 'string' && typeof i?.lastReplacedKm === 'number')
  );
}

function isFleetState(value: unknown): value is FleetState {
  if (!value || typeof value !== 'object') return false;
  const v = value as Partial<FleetState>;
  return typeof v.activeCarId === 'string' && Array.isArray(v.cars) && v.cars.length > 0 && v.cars.every(isGarageState);
}

/** Synchronous so the first frame already shows the driver's own data (no flash of seed data). */
export function readFleet(): FleetState | null {
  try {
    const raw = Storage.getItemSync(KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isFleetState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function writeFleet(state: FleetState): void {
  Storage.setItem(KEY, JSON.stringify(state)).catch(() => {
    // Persistence is a convenience; the in-memory state stays correct if a write fails.
  });
}

export function clearFleet(): void {
  Storage.removeItem(KEY).catch(() => {});
}
