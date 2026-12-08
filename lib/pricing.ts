import type { AddOn, BayType, DrivingRange } from '@/types';

export const OPEN_HOUR = 7; // 7:00 AM
export const CLOSE_HOUR = 22; // 10:00 PM
export const PEAK_START = 17; // 5:00 PM
export const MAX_DURATION = 3;
export const MAX_PLAYERS = 4;

export const BAY_MULTIPLIER: Record<BayType, number> = {
  standard: 1,
  trackman: 1.5,
  premium: 2,
};

export const BAY_LABEL: Record<BayType, string> = {
  standard: 'Standard',
  trackman: 'TrackMan',
  premium: 'Premium',
};

export const isPeakHour = (hour: number) => hour >= PEAK_START;

export function hourlyRate(range: DrivingRange, bayType: BayType, hour: number): number {
  const base = isPeakHour(hour) ? range.peak_price : range.non_peak_price;
  return base * BAY_MULTIPLIER[bayType];
}

export interface PriceBreakdown {
  bayTotal: number;
  addOnTotal: number;
  total: number;
  peakHours: number;
  nonPeakHours: number;
}

export function calculatePrice(
  range: DrivingRange,
  bayType: BayType,
  startHour: number,
  durationHours: number,
  addOns: AddOn[],
): PriceBreakdown {
  let bayTotal = 0;
  let peakHours = 0;
  for (let h = startHour; h < startHour + durationHours; h++) {
    bayTotal += hourlyRate(range, bayType, h);
    if (isPeakHour(h)) peakHours++;
  }
  const addOnTotal = addOns.reduce((sum, a) => sum + a.price, 0);
  return {
    bayTotal,
    addOnTotal,
    total: bayTotal + addOnTotal,
    peakHours,
    nonPeakHours: durationHours - peakHours,
  };
}

export const formatMYR = (n: number) => `RM ${n.toFixed(n % 1 === 0 ? 0 : 2)}`;

export function formatHour(hour: number): string {
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:00 ${hour < 12 ? 'AM' : 'PM'}`;
}

export const formatSlot = (start: number, duration: number) =>
  `${formatHour(start)} – ${formatHour(start + duration)}`;

/** True if [start, start+duration) overlaps any taken slot. */
export function overlaps(start: number, duration: number, taken: { start_hour: number; duration_hours: number }[]) {
  return taken.some((t) => start < t.start_hour + t.duration_hours && t.start_hour < start + duration);
}
