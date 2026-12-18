/** A single update larger than this is almost certainly a typo. */
export const MAX_ODOMETER_JUMP_KM = 50_000;

export type OdometerInputError = 'empty' | 'lower' | 'tooHigh';

export type OdometerParseResult = { ok: true; km: number } | { ok: false; error: OdometerInputError };

/** Parses what the driver typed ("142 500") and checks it against the current reading. */
export function parseOdometerInput(input: string, currentKm: number): OdometerParseResult {
  const digits = input.replace(/\D/g, '');
  if (digits.length === 0) return { ok: false, error: 'empty' };
  const km = Number(digits);
  if (km < currentKm) return { ok: false, error: 'lower' };
  if (km - currentKm > MAX_ODOMETER_JUMP_KM) return { ok: false, error: 'tooHigh' };
  return { ok: true, km };
}
