import { describe, expect, it } from '@jest/globals';
import { parseCustomItem } from '@/domain/custom-item';
import { getSchedule } from '@/domain/schedule';

import { seedState, TODAY, TODAY_ISO } from '@/test/fixtures';

const vehicle = seedState().vehicle;
const base = { name: 'Płyn do spryskiwaczy', intervalKm: '', intervalMonths: '1', cost: '25' };

describe('parseCustomItem', () => {
  it('builds a monthly item that starts today', () => {
    const result = parseCustomItem(base, vehicle, TODAY_ISO, 'custom-1');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.item).toMatchObject({
      id: 'custom-1',
      name: 'Płyn do spryskiwaczy',
      kind: 'replace',
      custom: true,
      intervalMonths: 1,
      lastReplacedKm: vehicle.odometerKm,
      lastReplacedDate: TODAY_ISO,
    });
    expect(result.item.intervalKm).toBeUndefined();
    expect(result.item.priceTiers.standard).toEqual({ min: 25, max: 25 });
    expect(result.item.laborCost).toEqual({ min: 0, max: 0 });
    expect(getSchedule(result.item, vehicle, TODAY).status).toBe('ok');
  });

  it('accepts a km-only interval with spaces', () => {
    const result = parseCustomItem({ ...base, intervalKm: '10 000', intervalMonths: '' }, vehicle, TODAY_ISO, 'c');
    expect(result.ok && result.item.intervalKm).toBe(10000);
  });

  it('treats an empty cost as zero', () => {
    const result = parseCustomItem({ ...base, cost: '' }, vehicle, TODAY_ISO, 'c');
    expect(result.ok && result.item.priceTiers.standard).toEqual({ min: 0, max: 0 });
  });

  it('requires a name', () => {
    const result = parseCustomItem({ ...base, name: '   ' }, vehicle, TODAY_ISO, 'c');
    expect(result).toEqual({ ok: false, errors: ['name'] });
  });

  it('requires at least one interval', () => {
    const result = parseCustomItem({ ...base, intervalMonths: '' }, vehicle, TODAY_ISO, 'c');
    expect(result).toEqual({ ok: false, errors: ['interval'] });
  });

  it('rejects zero and absurd intervals', () => {
    expect(parseCustomItem({ ...base, intervalMonths: '0' }, vehicle, TODAY_ISO, 'c').ok).toBe(false);
    expect(parseCustomItem({ ...base, intervalMonths: '', intervalKm: '5000000' }, vehicle, TODAY_ISO, 'c').ok).toBe(false);
  });

  it('reports every problem at once', () => {
    const result = parseCustomItem({ name: '', intervalKm: '', intervalMonths: '', cost: '' }, vehicle, TODAY_ISO, 'c');
    expect(result).toEqual({ ok: false, errors: ['name', 'interval'] });
  });
});
