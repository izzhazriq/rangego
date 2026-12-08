const pad = (n: number) => String(n).padStart(2, '0');

/** Local date as YYYY-MM-DD. */
export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseISODate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function nextDays(count: number, from = new Date()): string[] {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
    return toISODate(d);
  });
}

export function formatDate(s: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) {
  return parseISODate(s).toLocaleDateString('en-MY', opts);
}

/** Booking start as a Date in local time. */
export function bookingStart(date: string, hour: number): Date {
  const d = parseISODate(date);
  d.setHours(hour, 0, 0, 0);
  return d;
}

export function isPast(date: string, hour: number, now = new Date()): boolean {
  return bookingStart(date, hour).getTime() <= now.getTime();
}
