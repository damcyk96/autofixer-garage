import { describe, expect, it } from '@jest/globals';
import { pickTip } from '@/domain/tips';

describe('pickTip', () => {
  it('never repeats the previous tip', () => {
    const tips = ['a', 'b', 'c', 'd'];
    let previous: number | null = null;
    for (let i = 0; i < 100; i++) {
      const next = pickTip(tips, previous);
      expect(next).not.toBe(previous);
      expect(next).toBeGreaterThanOrEqual(0);
      expect(next).toBeLessThan(tips.length);
      previous = next;
    }
  });

  it('with one tip returns 0', () => {
    expect(pickTip(['only'], 0)).toBe(0);
    expect(pickTip(['only'], null)).toBe(0);
  });

  it('covers the last index', () => {
    expect(pickTip(['a', 'b', 'c'], 0, () => 0.99)).toBe(2);
  });
});
