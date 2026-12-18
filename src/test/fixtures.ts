import seed from '@/data/garage.json';
import type { GarageState, ServiceItem } from '@/domain/types';

/** Fixed "today" so schedules are deterministic. */
export const TODAY = new Date(2026, 11, 18);
export const TODAY_ISO = '2026-12-18';

export function seedState(): GarageState {
  return structuredClone(seed) as GarageState;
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
