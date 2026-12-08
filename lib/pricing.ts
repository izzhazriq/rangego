import type { AddOn, BayType, DrivingRange } from '@/types';

import { parseISODate } from './dates';

export const OPEN_HOUR = 7; // earliest start across all ranges
export const CLOSE_HOUR = 22; // latest finish across all ranges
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

/** Opening hours [open, close) for a range on a given YYYY-MM-DD date. */
export function hoursFor(range: DrivingRange, date: string): [number, number] {
  const day = parseISODate(date).getDay();
  return range.opening_hours?.[day] ?? [OPEN_HOUR, CLOSE_HOUR];
}

/** Price per ball, or null when the bucket size is not published. */
export function pricePerBall(range: DrivingRange): number | null {
  return range.bucket_balls ? range.bucket_price / range.bucket_balls : null;
}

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

export const formatMYR = (n: number) => `RM ${Number.isInteger(n) ? n : n.toFixed(2)}`;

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
