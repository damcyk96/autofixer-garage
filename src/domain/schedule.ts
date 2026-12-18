import { addCalendarMonths, addFractionalMonths, daysBetween, parseDate } from './dates';
import type { GarageState, ItemSchedule, ItemStatus, ServiceItem, Vehicle } from './types';

/** An item is "soon" when it is due within this many days or km. */
export const SOON_DAYS = 30;
export const SOON_KM = 1500;

const STATUS_RANK: Record<ItemStatus, number> = {
  overdue: 0,
  flagged: 1,
  soon: 2,
  checkDue: 3,
  ok: 4,
};

/** Date by which the car will have driven `km`, given its monthly average. */
export function dateForKm(km: number, vehicle: Vehicle, today: Date): Date | null {
  if (vehicle.avgMonthlyKm <= 0) return null;
  return addFractionalMonths(today, km / vehicle.avgMonthlyKm);
}

function scheduleReplace(item: ServiceItem, vehicle: Vehicle, today: Date, kmSinceReplaced: number): ItemSchedule {
  const kmLeft = item.intervalKm != null ? item.intervalKm - kmSinceReplaced : null;
  const dateByKm = kmLeft != null ? dateForKm(kmLeft, vehicle, today) : null;
  const dateByTime =
    item.intervalMonths != null ? addCalendarMonths(parseDate(item.lastReplacedDate), item.intervalMonths) : null;

  let dueDate: Date | null = null;
  let trigger: ItemSchedule['trigger'] = null;
  if (dateByKm && (!dateByTime || dateByKm <= dateByTime)) {
    dueDate = dateByKm;
    trigger = 'km';
  } else if (dateByTime) {
    dueDate = dateByTime;
    trigger = 'time';
  }

  const daysLeft = dueDate ? daysBetween(today, dueDate) : null;
  let status: ItemStatus = 'ok';
  if ((kmLeft != null && kmLeft < 0) || (daysLeft != null && daysLeft < 0)) status = 'overdue';
  else if ((kmLeft != null && kmLeft <= SOON_KM) || (daysLeft != null && daysLeft <= SOON_DAYS)) status = 'soon';

  return { item, status, dueDate, kmLeft, trigger, kmSinceReplaced };
}

function scheduleInspect(item: ServiceItem, vehicle: Vehicle, kmSinceReplaced: number): ItemSchedule {
  // We never claim to know wear: the next check is due after a fixed distance
  // since the last check, or — if never checked — once the part reaches its typical minimum life.
  const nextCheckAtKm =
    item.lastCheckedKm != null
      ? item.lastCheckedKm + (item.checkEveryKm ?? 0)
      : item.lastReplacedKm + (item.typicalLifeKm?.min ?? 0);
  const kmLeft = nextCheckAtKm - vehicle.odometerKm;

  let status: ItemStatus = 'ok';
  if (item.replacementFlagged) status = 'flagged';
  else if (kmLeft <= 0) status = 'checkDue';

  return { item, status, dueDate: null, kmLeft, trigger: null, kmSinceReplaced };
}

export function getSchedule(item: ServiceItem, vehicle: Vehicle, today: Date): ItemSchedule {
  const kmSinceReplaced = vehicle.odometerKm - item.lastReplacedKm;
  return item.kind === 'replace'
    ? scheduleReplace(item, vehicle, today, kmSinceReplaced)
    : scheduleInspect(item, vehicle, kmSinceReplaced);
}

function compareUrgency(a: ItemSchedule, b: ItemSchedule): number {
  const rank = STATUS_RANK[a.status] - STATUS_RANK[b.status];
  if (rank !== 0) return rank;
  const aTime = a.dueDate?.getTime() ?? Number.POSITIVE_INFINITY;
  const bTime = b.dueDate?.getTime() ?? Number.POSITIVE_INFINITY;
  if (aTime !== bTime) return aTime - bTime;
  return (a.kmLeft ?? Number.POSITIVE_INFINITY) - (b.kmLeft ?? Number.POSITIVE_INFINITY);
}

/** All items, most urgent first. */
export function getSchedules(state: GarageState, today: Date): ItemSchedule[] {
  return state.items.map((item) => getSchedule(item, state.vehicle, today)).sort(compareUrgency);
}

export function getNextStep(schedules: ItemSchedule[]): ItemSchedule | null {
  return schedules.find((s) => s.status !== 'ok') ?? null;
}

export function getAttentionCount(schedules: ItemSchedule[]): number {
  return schedules.filter((s) => s.status !== 'ok').length;
}
