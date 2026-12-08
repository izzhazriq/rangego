import type { AddOn, Bay, BayType, DrivingRange } from '@/types';

// Sample data used in demo mode. supabase/schema.sql seeds the same rows.
export const SAMPLE_RANGES: DrivingRange[] = [
  {
    id: 'r1', name: 'KLGCC Golf Range', location: 'Mont Kiara, Kuala Lumpur', state: 'Kuala Lumpur',
    description: 'Two-tier floodlit range minutes from the city, with grass tee areas and TrackMan bays.',
    non_peak_price: 65, peak_price: 100, amenities: ['TrackMan', 'Floodlights', 'Pro Shop', 'Café', 'Parking'],
    rating: 4.8, is_featured: true, image_color: '#0B3D2E',
  },
  {
    id: 'r2', name: 'Tropicana Golf Range', location: 'Petaling Jaya, Selangor', state: 'Selangor',
    description: 'Covered two-level range with a short-game area and putting green.',
    non_peak_price: 55, peak_price: 90, amenities: ['Floodlights', 'Short Game Area', 'Putting Green', 'Café'],
    rating: 4.6, is_featured: true, image_color: '#123B52',
  },
  {
    id: 'r3', name: 'Saujana Golf Range', location: 'Subang, Selangor', state: 'Selangor',
    description: 'Quiet resort range near the airport, popular for early-morning sessions.',
    non_peak_price: 60, peak_price: 95, amenities: ['TrackMan', 'Coaching', 'Locker Room', 'Parking'],
    rating: 4.7, is_featured: true, image_color: '#3A2A12',
  },
  {
    id: 'r4', name: 'Horizon Hills Golf Range', location: 'Iskandar Puteri, Johor', state: 'Johor',
    description: 'Open-air range with target greens and a relaxed weekend crowd.',
    non_peak_price: 45, peak_price: 75, amenities: ['Target Greens', 'Floodlights', 'Café'],
    rating: 4.5, is_featured: false, image_color: '#2B1640',
  },
  {
    id: 'r5', name: 'Bukit Jalil Golf Range', location: 'Bukit Jalil, Kuala Lumpur', state: 'Kuala Lumpur',
    description: 'Large covered range next to the sports city, good value after work.',
    non_peak_price: 50, peak_price: 85, amenities: ['Floodlights', 'Pro Shop', 'Coaching', 'Parking'],
    rating: 4.4, is_featured: false, image_color: '#40121C',
  },
  {
    id: 'r6', name: 'Penang Golf Range', location: 'Bayan Lepas, Penang', state: 'Penang',
    description: 'Seaside range with sunset views and video swing analysis bays.',
    non_peak_price: 40, peak_price: 70, amenities: ['Video Analysis', 'Floodlights', 'Café'],
    rating: 4.5, is_featured: false, image_color: '#103A3A',
  },
];

// Each range: bays 1-8 standard, 9-11 TrackMan, 12 premium.
function bayTypeFor(n: number): BayType {
  if (n <= 8) return 'standard';
  if (n <= 11) return 'trackman';
  return 'premium';
}

export const SAMPLE_BAYS: Bay[] = SAMPLE_RANGES.flatMap((r) =>
  Array.from({ length: 12 }, (_, i) => {
    const n = i + 1;
    const type = bayTypeFor(n);
    return {
      id: `${r.id}-b${n}`,
      range_id: r.id,
      bay_number: n,
      bay_type: type,
      is_trackman: type !== 'standard',
      status: 'available' as const,
    };
  }),
);

export const SAMPLE_ADD_ONS: AddOn[] = [
  { id: 'a1', name: 'Club Rental Set', price: 30, category: 'equipment' },
  { id: 'a2', name: 'TrackMan Performance Analytics', price: 50, category: 'analytics' },
  { id: 'a3', name: 'Premium Ball Bucket (100 balls)', price: 25, category: 'equipment' },
  { id: 'a4', name: 'Glove & Tee Pack', price: 45, category: 'equipment' },
  { id: 'a5', name: 'Video Swing Analysis', price: 35, category: 'analytics' },
  { id: 'a6', name: 'Refreshment Package', price: 20, category: 'refreshment' },
  { id: 'a7', name: 'Pro Lesson Add-on (30 min)', price: 80, category: 'coaching' },
];

export const PROMOTIONS = [
  { id: 'p1', title: 'Weekday Mornings', body: 'Non-peak rates from RM 40/hour before 5 PM.' },
  { id: 'p2', title: 'Try TrackMan', body: 'See ball speed, spin and carry on every shot.' },
];
