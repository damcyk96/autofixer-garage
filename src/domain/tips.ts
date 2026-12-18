/**
 * Picks a random tip index that differs from the previous one,
 * so every opening of the sheet shows something new.
 */
export function pickTip(tips: readonly string[], previousIndex: number | null, random: () => number = Math.random): number {
  if (tips.length <= 1) return 0;
  if (previousIndex == null || previousIndex < 0 || previousIndex >= tips.length) {
    return Math.floor(random() * tips.length);
  }
  const candidate = Math.floor(random() * (tips.length - 1));
  return candidate >= previousIndex ? candidate + 1 : candidate;
}
