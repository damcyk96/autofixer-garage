import type { ServiceItem, Vehicle } from './types';

export type CustomItemInput = {
  name: string;
  intervalKm: string;
  intervalMonths: string;
  /** Total cost in PLN; empty means free (e.g. done yourself). */
  cost: string;
};

export type CustomItemError = 'name' | 'interval' | 'cost';

export type CustomItemResult = { ok: true; item: ServiceItem } | { ok: false; errors: CustomItemError[] };

const LIMITS = { km: [100, 300_000], months: [1, 120], cost: [0, 100_000] } as const;

/** '' → null (not given); otherwise digits only, NaN when unusable. */
function parseNumber(input: string): number | null {
  const trimmed = input.trim();
  if (trimmed === '') return null;
  const digits = trimmed.replace(/[\s\u00A0]/g, '');
  return /^\d+$/.test(digits) ? Number(digits) : Number.NaN;
}

function within(n: number, [min, max]: readonly [number, number]): boolean {
  return Number.isFinite(n) && n >= min && n <= max;
}

/**
 * Turns the "add your own task" form into a service item that starts counting today.
 * At least one interval is required, so the item can always be scheduled.
 */
export function parseCustomItem(input: CustomItemInput, vehicle: Vehicle, todayIso: string, id: string): CustomItemResult {
  const errors: CustomItemError[] = [];
  const name = input.name.trim();
  if (name.length === 0) errors.push('name');

  const km = parseNumber(input.intervalKm);
  const months = parseNumber(input.intervalMonths);
  const kmOk = km === null || within(km, LIMITS.km);
  const monthsOk = months === null || within(months, LIMITS.months);
  if ((km === null && months === null) || !kmOk || !monthsOk) errors.push('interval');

  const cost = parseNumber(input.cost) ?? 0;
  if (!within(cost, LIMITS.cost)) errors.push('cost');

  if (errors.length > 0) return { ok: false, errors };

  const price = { min: cost, max: cost };
  return {
    ok: true,
    item: {
      id,
      name,
      kind: 'replace',
      custom: true,
      partSpec: 'Własna czynność',
      image: 'custom',
      tips: [],
      priceTiers: { economy: price, standard: price, premium: price },
      laborCost: { min: 0, max: 0 },
      lastReplacedKm: vehicle.odometerKm,
      lastReplacedDate: todayIso,
      ...(km !== null && { intervalKm: km }),
      ...(months !== null && { intervalMonths: months }),
    },
  };
}
