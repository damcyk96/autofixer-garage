import Storage from 'expo-sqlite/kv-store';

import type { GarageState } from '@/domain/types';

/** Bump when the stored shape or the seed changes, so old data is discarded instead of misread. */
const KEY = 'garage-state:v1';

function isGarageState(value: unknown): value is GarageState {
  if (!value || typeof value !== 'object') return false;
  const v = value as Partial<GarageState>;
  return (
    typeof v.vehicle === 'object' &&
    v.vehicle !== null &&
    typeof v.vehicle.odometerKm === 'number' &&
    Array.isArray(v.items) &&
    v.items.every((i) => typeof i?.id === 'string' && typeof i?.lastReplacedKm === 'number')
  );
}

/** Synchronous so the first frame already shows the driver's own data (no flash of seed data). */
export function readGarage(): GarageState | null {
  try {
    const raw = Storage.getItemSync(KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isGarageState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function writeGarage(state: GarageState): void {
  Storage.setItem(KEY, JSON.stringify(state)).catch(() => {
    // Persistence is a convenience; the in-memory state stays correct if a write fails.
  });
}

export function clearGarage(): void {
  Storage.removeItem(KEY).catch(() => {});
}
