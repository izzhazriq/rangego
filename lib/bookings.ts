import type { Booking } from '@/types';
import { isPast } from './dates';

export type BookingState = 'upcoming' | 'past' | 'cancelled';

export function bookingState(b: Booking): BookingState {
  if (b.status === 'cancelled') return 'cancelled';
  if (b.status === 'completed' || isPast(b.booking_date, b.start_hour + b.duration_hours)) return 'past';
  return 'upcoming';
}
