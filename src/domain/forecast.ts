import { addCalendarMonths, addFractionalMonths, earlier } from './dates';
import { getSchedule } from './schedule';
import type { Forecast, ForecastHorizon, GarageState, ServiceItem, Vehicle } from './types';

const MAX_OCCURRENCES = 24;

/** Next due date after a replacement done on `from`. */
function nextAfter(item: ServiceItem, vehicle: Vehicle, from: Date): Date | null {
  const byKm =
    item.intervalKm != null && vehicle.avgMonthlyKm > 0
      ? addFractionalMonths(from, item.intervalKm / vehicle.avgMonthlyKm)
      : null;
  const byTime = item.intervalMonths != null ? addCalendarMonths(from, item.intervalMonths) : null;
  return earlier(byKm, byTime);
}

/** How many times the item needs replacing within the horizon. */
function occurrences(item: ServiceItem, vehicle: Vehicle, today: Date, end: Date): number {
  if (item.kind === 'inspect') return item.replacementFlagged ? 1 : 0;

  const first = getSchedule(item, vehicle, today).dueDate;
  let count = 0;
  // An overdue item is due now, not in the past.
  let date: Date | null = first && first < today ? today : first;
  while (date && date <= end && count < MAX_OCCURRENCES) {
    count += 1;
    date = nextAfter(item, vehicle, date);
  }
  return count;
}

/** Expected replacements and their cost (standard tier) within the horizon. Inspections are excluded. */
export function getForecast(state: GarageState, today: Date, horizonMonths: ForecastHorizon): Forecast {
  const end = addCalendarMonths(today, horizonMonths);
  const result: Forecast = { replacements: 0, parts: { min: 0, max: 0 }, service: { min: 0, max: 0 } };

  for (const item of state.items) {
    const n = occurrences(item, state.vehicle, today, end);
    if (n === 0) continue;
    const { standard } = item.priceTiers;
    result.replacements += n;
    result.parts.min += n * standard.min;
    result.parts.max += n * standard.max;
    result.service.min += n * (standard.min + item.laborCost.min);
    result.service.max += n * (standard.max + item.laborCost.max);
  }
  return result;
}
