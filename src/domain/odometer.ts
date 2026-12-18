import type { GarageState } from './types';

/** A single update larger than this is almost certainly a typo. */
export const MAX_ODOMETER_JUMP_KM = 50_000;

export type OdometerInputError = 'empty' | 'lower' | 'tooHigh';

export type OdometerParseResult = { ok: true; km: number } | { ok: false; error: OdometerInputError };

/**
 * The lowest reading the car can have: the highest mileage on record (a replacement, a check
 * or a history entry). Anything between this and the current reading is a correction of a typo.
 */
export function odometerFloor(state: GarageState): number {
  let floor = 0;
  for (const item of state.items) floor = Math.max(floor, item.lastReplacedKm, item.lastCheckedKm ?? 0);
  for (const event of state.history) floor = Math.max(floor, event.km);
  return floor;
}

/**
 * Parses what the driver typed ("142 500"). It may be lower than the current reading, to fix
 * a typo, but never below `floorKm`; a jump is measured from the current reading.
 */
export function parseOdometerInput(input: string, currentKm: number, floorKm = currentKm): OdometerParseResult {
  const digits = input.replace(/\D/g, '');
  if (digits.length === 0) return { ok: false, error: 'empty' };
  const km = Number(digits);
  if (km < floorKm) return { ok: false, error: 'lower' };
  if (km - currentKm > MAX_ODOMETER_JUMP_KM) return { ok: false, error: 'tooHigh' };
  return { ok: true, km };
}
