import { SAMPLE_ADD_ONS, SAMPLE_RANGES } from '@/data/sample';
import {
  BAY_MULTIPLIER, CLOSE_HOUR, OPEN_HOUR,
  calculatePrice, formatHour, formatMYR, formatSlot, hourlyRate, hoursFor, isPeakHour, overlaps, pricePerBall,
} from '@/lib/pricing';

const range = (shortName: string) => {
  const r = SAMPLE_RANGES.find((x) => x.short_name === shortName);
  if (!r) throw new Error(`no range ${shortName}`);
  return r;
};

describe('peak hours', () => {
  it('starts at 5 PM', () => {
    expect(isPeakHour(16)).toBe(false);
    expect(isPeakHour(17)).toBe(true);
  });
});

describe('hourlyRate', () => {
  const tpc = range('TPC Kuala Lumpur');
  it('uses the off-peak rate before 5 PM and the peak rate after', () => {
    expect(hourlyRate(tpc, 'standard', 10)).toBe(tpc.non_peak_price);
    expect(hourlyRate(tpc, 'standard', 18)).toBe(tpc.peak_price);
  });
  it('applies bay multipliers', () => {
    expect(hourlyRate(tpc, 'trackman', 10)).toBe(tpc.non_peak_price * BAY_MULTIPLIER.trackman);
    expect(hourlyRate(tpc, 'premium', 18)).toBe(tpc.peak_price * 2);
  });
});

describe('calculatePrice', () => {
  const trop = range('Tropicana');
  it('splits a session that crosses into peak hours', () => {
    const p = calculatePrice(trop, 'trackman', 16, 2, []);
    // 16:00 off-peak 22 x 1.5 = 33, 17:00 peak 28 x 1.5 = 42
    expect(p).toEqual({ bayTotal: 75, addOnTotal: 0, total: 75, peakHours: 1, nonPeakHours: 1 });
  });
  it('adds add-ons to the total', () => {
    const clubs = SAMPLE_ADD_ONS.find((a) => a.name === 'Club Rental Set')!;
    const p = calculatePrice(trop, 'standard', 9, 1, [clubs]);
    expect(p.total).toBe(trop.non_peak_price + clubs.price);
    expect(p.addOnTotal).toBe(clubs.price);
  });
});

describe('hoursFor', () => {
  it('uses the range timetable for that weekday', () => {
    // 2026-12-07 is a Monday: Tropicana opens at 2 PM on Mondays.
    expect(hoursFor(range('Tropicana'), '2026-12-07')).toEqual([14, 22]);
    expect(hoursFor(range('Tropicana'), '2026-12-08')).toEqual([9, 22]);
  });
  it('falls back to the global hours when a range has no timetable', () => {
    const r = { ...range('Tropicana'), opening_hours: undefined as never };
    expect(hoursFor(r, '2026-12-07')).toEqual([OPEN_HOUR, CLOSE_HOUR]);
  });
});

describe('overlaps', () => {
  const taken = [{ start_hour: 10, duration_hours: 2 }];
  it.each([
    [8, 2, false], // ends exactly when the booking starts
    [9, 2, true],
    [11, 1, true],
    [12, 1, false], // starts exactly when the booking ends
  ])('start %i for %i h -> %s', (start, duration, expected) => {
    expect(overlaps(start, duration, taken)).toBe(expected);
  });
});

describe('formatting', () => {
  it('formats money, hours and slots', () => {
    expect(formatMYR(30)).toBe('RM 30');
    expect(formatMYR(8.65)).toBe('RM 8.65');
    expect(formatHour(0)).toBe('12:00 AM');
    expect(formatHour(12)).toBe('12:00 PM');
    expect(formatSlot(16, 2)).toBe('4:00 PM – 6:00 PM');
  });
});

describe('sample range data', () => {
  it.each(SAMPLE_RANGES.map((r) => [r.short_name, r] as const))('%s: hourly rates follow the pricing formula', (_, r) => {
    const perBall = pricePerBall(r);
    expect(perBall).not.toBeNull();
    // Off-peak = price per ball x 120 balls; peak = off-peak x 1.25 (both rounded).
    expect(r.non_peak_price).toBe(Math.round(perBall! * 120));
    expect(r.peak_price).toBe(Math.round(r.non_peak_price * 1.25));
  });

  it.each(SAMPLE_RANGES.map((r) => [r.short_name, r] as const))('%s: has valid opening hours for every weekday', (_, r) => {
    expect(r.opening_hours).toHaveLength(7);
    for (const [open, close] of r.opening_hours) {
      expect(open).toBeGreaterThanOrEqual(OPEN_HOUR);
      expect(close).toBeLessThanOrEqual(CLOSE_HOUR);
      expect(open).toBeLessThan(close);
    }
  });

  it('marks estimated prices and links published ones to a source', () => {
    for (const r of SAMPLE_RANGES) {
      if (r.price_source === 'published') expect(r.source_url).toMatch(/^https?:\/\//);
      expect(r.price_note.length).toBeGreaterThan(0);
    }
  });
});
