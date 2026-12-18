import seed from '@/data/garage.json';
import type { FleetState, GarageState, ServiceItem } from '@/domain/types';

/** Fixed "today" so schedules are deterministic. */
export const TODAY = new Date(2026, 11, 18);
export const TODAY_ISO = '2026-12-18';

export function seedFleet(): FleetState {
  return structuredClone(seed) as FleetState;
}

/** The first sample car (Skoda Octavia); most rules are tested against it. */
export function seedState(): GarageState {
  return seedFleet().cars[0]!;
}

export function item(state: GarageState, id: string): ServiceItem {
  const found = state.items.find((i) => i.id === id);
  if (!found) throw new Error(`No item ${id}`);
  return found;
}

export function ymd(date: Date | null): string | null {
  if (!date) return null;
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}
