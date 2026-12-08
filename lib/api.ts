import AsyncStorage from '@react-native-async-storage/async-storage';
import { SAMPLE_ADD_ONS, SAMPLE_BAYS, SAMPLE_RANGES } from '@/data/sample';
import type {
  AddOn, Bay, Booking, BookingInput, BookingWithDetails, DrivingRange, Profile, Slot,
} from '@/types';
import { calculatePrice, CLOSE_HOUR, hoursFor, OPEN_HOUR, overlaps } from './pricing';
import { isDemoMode, supabase } from './supabase';

// One data layer, two backends: Supabase when configured, otherwise
// sample data with bookings kept on the device (demo mode).

const DEMO_BOOKINGS = 'rangego.demo.bookings';
const DEMO_PROFILE = 'rangego.demo.profile';

export function newBookingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `RG-${s}`;
}

const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

function db() {
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
}

function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

// ── Ranges, bays, add-ons ────────────────────────────────────────────────────

export async function listRanges(): Promise<DrivingRange[]> {
  if (isDemoMode) return SAMPLE_RANGES;
  const { data, error } = await db().from('driving_ranges').select('*').order('is_featured', { ascending: false }).order('name');
  fail(error);
  return (data ?? []) as DrivingRange[];
}

export async function getRange(id: string): Promise<DrivingRange | null> {
  if (isDemoMode) return SAMPLE_RANGES.find((r) => r.id === id) ?? null;
  const { data, error } = await db().from('driving_ranges').select('*').eq('id', id).maybeSingle();
  fail(error);
  return (data as DrivingRange) ?? null;
}

export async function listBays(rangeId: string): Promise<Bay[]> {
  if (isDemoMode) return SAMPLE_BAYS.filter((b) => b.range_id === rangeId);
  const { data, error } = await db().from('bays').select('*').eq('range_id', rangeId).order('bay_number');
  fail(error);
  return (data ?? []) as Bay[];
}

export async function listAddOns(): Promise<AddOn[]> {
  if (isDemoMode) return SAMPLE_ADD_ONS;
  const { data, error } = await db().from('add_ons').select('*').order('price');
  fail(error);
  return (data ?? []) as AddOn[];
}

// ── Availability ─────────────────────────────────────────────────────────────

/** Deterministic "other customers" so demo mode shows realistic availability. */
function demoOtherBookings(bayId: string, date: string): Slot[] {
  let h = 0;
  for (const c of `${bayId}|${date}`) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const slots: Slot[] = [];
  for (let hour = OPEN_HOUR; hour < CLOSE_HOUR; hour += 2) {
    h = (h * 1103515245 + 12345) >>> 0;
    if (h % 100 < 28) slots.push({ start_hour: hour, duration_hours: hour + 2 <= CLOSE_HOUR ? 2 : 1 });
  }
  return slots;
}

/** Slots already taken on a bay for a date. Excludes the booking being rescheduled. */
export async function getTakenSlots(bayId: string, date: string, excludeBookingId?: string): Promise<Slot[]> {
  if (isDemoMode) {
    const mine = (await demoBookings())
      .filter((b) => b.bay_id === bayId && b.booking_date === date && b.status !== 'cancelled' && b.id !== excludeBookingId)
      .map(({ start_hour, duration_hours }) => ({ start_hour, duration_hours }));
    return [...demoOtherBookings(bayId, date), ...mine];
  }
  const { data, error } = await db().rpc('get_taken_slots', {
    p_bay_id: bayId,
    p_date: date,
    p_exclude_booking: excludeBookingId ?? null,
  });
  fail(error);
  return (data ?? []) as Slot[];
}

// ── Bookings ─────────────────────────────────────────────────────────────────

async function demoBookings(): Promise<Booking[]> {
  const raw = await AsyncStorage.getItem(DEMO_BOOKINGS);
  return raw ? (JSON.parse(raw) as Booking[]) : [];
}

async function saveDemoBookings(list: Booking[]) {
  await AsyncStorage.setItem(DEMO_BOOKINGS, JSON.stringify(list));
}

function withDetails(b: Booking): BookingWithDetails {
  const range = SAMPLE_RANGES.find((r) => r.id === b.range_id)!;
  const bay = SAMPLE_BAYS.find((x) => x.id === b.bay_id)!;
  return { ...b, range, bay };
}

async function priceFor(input: BookingInput): Promise<number> {
  const [range, bays, addOns] = await Promise.all([getRange(input.range_id), listBays(input.range_id), listAddOns()]);
  const bay = bays.find((b) => b.id === input.bay_id);
  if (!range || !bay) throw new Error('Range or bay not found.');
  const chosen = addOns.filter((a) => input.add_on_ids.includes(a.id));
  return calculatePrice(range, bay.bay_type, input.start_hour, input.duration_hours, chosen).total;
}

async function assertSlotFree(input: BookingInput, excludeId?: string) {
  const range = await getRange(input.range_id);
  if (!range) throw new Error('Range not found.');
  const [open, close] = hoursFor(range, input.booking_date);
  if (input.start_hour < open || input.start_hour + input.duration_hours > close) {
    throw new Error(`Outside opening hours. ${range.short_name}: ${range.hours_note}.`);
  }
  const taken = await getTakenSlots(input.bay_id, input.booking_date, excludeId);
  if (overlaps(input.start_hour, input.duration_hours, taken)) {
    throw new Error('That time is no longer available. Pick another slot.');
  }
}

export async function listMyBookings(userId: string): Promise<BookingWithDetails[]> {
  if (isDemoMode) {
    return (await demoBookings())
      .filter((b) => b.user_id === userId)
      .map(withDetails)
      .sort((a, b) => (a.booking_date + a.start_hour).localeCompare(b.booking_date + b.start_hour));
  }
  const { data, error } = await db()
    .from('bookings')
    .select('*, range:driving_ranges(*), bay:bays(*)')
    .eq('user_id', userId)
    .order('booking_date')
    .order('start_hour');
  fail(error);
  return (data ?? []) as BookingWithDetails[];
}

export async function getBooking(id: string): Promise<BookingWithDetails | null> {
  if (isDemoMode) {
    const b = (await demoBookings()).find((x) => x.id === id);
    return b ? withDetails(b) : null;
  }
  const { data, error } = await db()
    .from('bookings')
    .select('*, range:driving_ranges(*), bay:bays(*)')
    .eq('id', id)
    .maybeSingle();
  fail(error);
  return (data as BookingWithDetails) ?? null;
}

export async function createBooking(userId: string, input: BookingInput): Promise<Booking> {
  await assertSlotFree(input);
  if (isDemoMode) {
    const total_price = await priceFor(input);
    const booking: Booking = {
      ...input, id: uid(), user_id: userId, total_price, status: 'confirmed',
      qr_code: newBookingCode(), created_at: new Date().toISOString(),
    };
    await saveDemoBookings([...(await demoBookings()), booking]);
    return booking;
  }
  const { data, error } = await db()
    .from('bookings')
    .insert({ ...input, user_id: userId, qr_code: newBookingCode() }) // price set by trigger
    .select()
    .single();
  fail(error);
  return data as Booking;
}

/** Reschedule or modify an active booking. */
export async function updateBooking(id: string, input: BookingInput): Promise<Booking> {
  await assertSlotFree(input, id);
  if (isDemoMode) {
    const total_price = await priceFor(input);
    const list = await demoBookings();
    const i = list.findIndex((b) => b.id === id);
    if (i < 0) throw new Error('Booking not found.');
    list[i] = { ...list[i], ...input, total_price };
    await saveDemoBookings(list);
    return list[i];
  }
  // The database recalculates total_price in a trigger.
  const { data, error } = await db()
    .from('bookings')
    .update(input)
    .eq('id', id)
    .select()
    .single();
  fail(error);
  return data as Booking;
}

/** Cancelling keeps the row and sets status to 'cancelled'. */
export async function cancelBooking(id: string): Promise<void> {
  if (isDemoMode) {
    const list = await demoBookings();
    await saveDemoBookings(list.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b)));
    return;
  }
  const { error } = await db().from('bookings').update({ status: 'cancelled' }).eq('id', id);
  fail(error);
}

// ── Profile ──────────────────────────────────────────────────────────────────

export async function getProfile(userId: string, email: string): Promise<Profile> {
  const blank: Profile = { id: userId, email, full_name: '', phone: '', role: 'user', handicap_level: '' };
  if (isDemoMode) {
    const raw = await AsyncStorage.getItem(DEMO_PROFILE);
    const p = raw ? (JSON.parse(raw) as Profile) : null;
    return p && p.id === userId ? p : blank;
  }
  const { data, error } = await db().from('profiles').select('*').eq('id', userId).maybeSingle();
  fail(error);
  return (data as Profile) ?? blank;
}

export async function updateProfile(profile: Profile): Promise<Profile> {
  if (isDemoMode) {
    await AsyncStorage.setItem(DEMO_PROFILE, JSON.stringify(profile));
    return profile;
  }
  const { full_name, phone, handicap_level } = profile;
  const { data, error } = await db()
    .from('profiles')
    .update({ full_name, phone, handicap_level })
    .eq('id', profile.id)
    .select()
    .single();
  fail(error);
  return data as Profile;
}
