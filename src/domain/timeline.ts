import { daysBetween } from './dates';
import type { ForecastHorizon, ItemSchedule, Vehicle } from './types';

const DAYS_PER_MONTH = 30.44;

export type TimelineMark = { itemId: string; name: string; kmAhead: number; status: ItemSchedule['status'] };
export type Timeline = { spanKm: number; marks: TimelineMark[] };

/** Distance until a schedule's replacement, expressed in km even when the trigger is time. */
function kmAhead(s: ItemSchedule, vehicle: Vehicle, today: Date): number | null {
  if (s.status === 'flagged' || s.status === 'overdue') return 0;
  if (s.item.kind !== 'replace') return null;
  if (s.trigger === 'km' && s.kmLeft != null) return s.kmLeft;
  if (s.dueDate && vehicle.avgMonthlyKm > 0) {
    const days = Math.max(daysBetween(today, s.dueDate), 0);
    return Math.round((days / DAYS_PER_MONTH) * vehicle.avgMonthlyKm);
  }
  return null;
}

/** Upcoming replacements placed on the road ahead, within the forecast horizon. */
export function getTimeline(
  schedules: ItemSchedule[],
  vehicle: Vehicle,
  today: Date,
  horizonMonths: ForecastHorizon,
): Timeline {
  const spanKm = Math.round(horizonMonths * vehicle.avgMonthlyKm);
  const marks: TimelineMark[] = [];
  for (const s of schedules) {
    const km = kmAhead(s, vehicle, today);
    if (km == null || km > spanKm) continue;
    marks.push({ itemId: s.item.id, name: s.item.name, kmAhead: km, status: s.status });
  }
  marks.sort((a, b) => a.kmAhead - b.kmAhead);
  return { spanKm, marks };
}
