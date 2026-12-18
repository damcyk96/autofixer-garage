import { addCalendarMonths, addFractionalMonths, earlier } from './dates';
import { getSchedule } from './schedule';
import type { Forecast, ForecastHorizon, GarageState, PriceRange, ServiceItem, Vehicle } from './types';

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

/** Due dates of the item within the horizon. */
function occurrences(item: ServiceItem, vehicle: Vehicle, today: Date, end: Date): Date[] {
  if (item.kind === 'inspect') return item.replacementFlagged ? [today] : [];

  const first = getSchedule(item, vehicle, today).dueDate;
  const dates: Date[] = [];
  // An overdue item is due now, not in the past.
  let date: Date | null = first && first < today ? today : first;
  while (date && date <= end && dates.length < MAX_OCCURRENCES) {
    dates.push(date);
    date = nextAfter(item, vehicle, date);
  }
  return dates;
}

export type ForecastItem = {
  itemId: string;
  name: string;
  count: number;
  firstDate: Date;
  parts: PriceRange;
  service: PriceRange;
};

/** Each item expected within the horizon, with its cost (standard tier), soonest first. */
export function getForecastItems(state: GarageState, today: Date, horizonMonths: ForecastHorizon): ForecastItem[] {
  const end = addCalendarMonths(today, horizonMonths);
  const result: ForecastItem[] = [];
  for (const item of state.items) {
    const dates = occurrences(item, state.vehicle, today, end);
    const n = dates.length;
    if (n === 0) continue;
    const { standard } = item.priceTiers;
    result.push({
      itemId: item.id,
      name: item.name,
      count: n,
      firstDate: dates[0]!,
      parts: { min: n * standard.min, max: n * standard.max },
      service: { min: n * (standard.min + item.laborCost.min), max: n * (standard.max + item.laborCost.max) },
    });
  }
  return result.sort((a, b) => a.firstDate.getTime() - b.firstDate.getTime());
}

/** Expected replacements and their cost (standard tier) within the horizon. Inspections are excluded. */
export function getForecast(state: GarageState, today: Date, horizonMonths: ForecastHorizon): Forecast {
  const result: Forecast = { replacements: 0, parts: { min: 0, max: 0 }, service: { min: 0, max: 0 } };
  for (const f of getForecastItems(state, today, horizonMonths)) {
    result.replacements += f.count;
    result.parts.min += f.parts.min;
    result.parts.max += f.parts.max;
    result.service.min += f.service.min;
    result.service.max += f.service.max;
  }
  return result;
}
