import { daysBetween } from '@/domain/dates';
import type { ItemSchedule, PriceRange } from '@/domain/types';

const NBSP = '\u00A0';

/** 141800 → "141 800" (Polish grouping with a non-breaking space). */
export function formatNumber(n: number): string {
  const sign = n < 0 ? '-' : '';
  const digits = String(Math.round(Math.abs(n)));
  return sign + digits.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}

export function formatKm(n: number): string {
  return `${formatNumber(n)}${NBSP}km`;
}

export function formatPriceRange(r: PriceRange): string {
  if (r.min === r.max) return `${formatNumber(r.min)}${NBSP}zł`;
  return `${formatNumber(r.min)}–${formatNumber(r.max)}${NBSP}zł`;
}

export function addRanges(a: PriceRange, b: PriceRange): PriceRange {
  return { min: a.min + b.min, max: a.max + b.max };
}

/** Polish plural: one / few (2–4, not 12–14) / many. */
export function plural(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export function formatRelativeDays(days: number): string {
  if (days <= 0) return 'dziś';
  if (days === 1) return 'jutro';
  if (days < 14) return `za ${days} ${plural(days, 'dzień', 'dni', 'dni')}`;
  if (days < 60) {
    const weeks = Math.round(days / 7);
    return `za ok. ${weeks} ${plural(weeks, 'tydzień', 'tygodnie', 'tygodni')}`;
  }
  const months = Math.round(days / 30.44);
  return `za ok. ${months} ${plural(months, 'miesiąc', 'miesiące', 'miesięcy')}`;
}

export type DueLabel = { primary: string; secondary?: string };

/** Human description of when an item is due. Never implies we know wear of inspect items. */
export function formatDueLabel(s: ItemSchedule, today: Date): DueLabel {
  if (s.item.kind === 'inspect') {
    if (s.status === 'flagged') return { primary: 'Do wymiany', secondary: 'wg Twojej kontroli' };
    if (s.status === 'checkDue') {
      return { primary: 'Warto sprawdzić', secondary: `${formatKm(s.kmSinceReplaced)} od wymiany` };
    }
    return { primary: `Kontrola za ok. ${formatKm(Math.max(s.kmLeft ?? 0, 0))}` };
  }

  const days = s.dueDate ? daysBetween(today, s.dueDate) : null;
  if (s.status === 'overdue') {
    if (s.kmLeft != null && s.kmLeft < 0) return { primary: `Po terminie o ${formatKm(-s.kmLeft)}` };
    return { primary: 'Po terminie' };
  }
  if (s.trigger === 'km' && s.kmLeft != null) {
    return { primary: `Za ok. ${formatKm(s.kmLeft)}`, secondary: days != null ? formatRelativeDays(days) : undefined };
  }
  if (days != null) {
    const label = formatRelativeDays(days);
    return { primary: label.charAt(0).toUpperCase() + label.slice(1), secondary: 'wg czasu od wymiany' };
  }
  return { primary: '—' };
}

export function formatAttention(count: number): string {
  if (count === 0) return 'Wszystko w porządku';
  return `${count} ${plural(count, 'rzecz wymaga', 'rzeczy wymagają', 'rzeczy wymaga')} uwagi`;
}

const MONTHS_SHORT = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];

/** '2026-06-01' → '1 cze 2026'. */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS_SHORT[m - 1]} ${y}`;
}
