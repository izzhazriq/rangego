import type { AddOn, Bay, BayType, DrivingRange } from '@/types';

// Sample data used in demo mode. supabase/schema.sql seeds the same rows.
//
// Prices: Malaysian ranges sell balls by the bucket. bucket_price is the
// walk-in price found online (see price_note / source_url), or an estimate
// where none is published. The hourly bay rate is derived from it:
//   a golfer hits about 120 balls an hour, so
//   non-peak hourly rate = price per ball x 120, rounded to RM 1
//   peak (5 PM onward)   = non-peak x 1.25, rounded to RM 1
// Photos are bundled in assets/ranges (see data/rangePhotos.ts). Tropicana,
// Horizon Hills and Penang use photos from the clubs' own websites. TPC KL and
// Saujana use Wikimedia Commons photos of the clubhouse and entrance. Bukit
// Jalil has no free photo, so it uses a generic range photo marked illustrative.
// Club photos belong to the clubs: replace them before publishing the app.

const commons = (file: string, width = 1280) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${width}`;
const commonsPage = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}`;

const every = (h: [number, number]): [number, number][] => Array.from({ length: 7 }, () => h);

const F = {
  tpc: 'KLGCC - panoramio.jpg',
  skyRange: 'Sky Range elevated golf driving range.jpg',
  saujana: 'Saujanaentrance.jpg',
};

export const SAMPLE_RANGES: DrivingRange[] = [
  {
    id: 'r1',
    name: 'TPC Kuala Lumpur Driving Range',
    short_name: 'TPC Kuala Lumpur',
    location: 'Bukit Kiara, Kuala Lumpur',
    state: 'Kuala Lumpur',
    description:
      'The former KLGCC range: a three-storey, 78-bay floodlit facility minutes from Mont Kiara, with a cashless ball system.',
    bucket_price: 60, bucket_balls: 240, non_peak_price: 30, peak_price: 38,
    price_source: 'published',
    price_note: 'Guest rate RM 60 for 240 balls (TPC press release, 2019).',
    source_url: 'https://tpc.com/press-releases/tpc-kuala-lumpurs-cashless-driving-range-reopens/',
    opening_hours: every([7, 22]), hours_note: 'Daily 6:30 AM – 10 PM',
    amenities: ['78 Bays', 'Three Storeys', 'Floodlights', 'Cashless Balls', 'Pro Shop', 'Café'],
    rating: 4.8, is_featured: true, image_color: '#0B3D2E',
    image_url: commons(F.tpc), image_credit: 'Clubhouse · 龍崎 (Panoramio) · Wikimedia Commons', image_page: commonsPage(F.tpc),
    image_is_illustrative: false, maps_query: 'TPC Kuala Lumpur driving range',
  },
  {
    id: 'r2',
    name: 'Tropicana GCC Driving Range',
    short_name: 'Tropicana',
    location: 'Jalan TR 8/3, Petaling Jaya',
    state: 'Selangor',
    description: 'Covered two-level range next to Tropicana Golf & Country Resort, with club rental at the counter.',
    bucket_price: 18, bucket_balls: 100, non_peak_price: 22, peak_price: 28,
    price_source: 'published',
    price_note: 'RM 18 for 100 balls, non-members (range guides, 2023–2026).',
    source_url: 'https://myweekendplan.asia/top-best-golf-driving-ranges-in-kl-selangor/',
    opening_hours: [[9, 22], [14, 22], [9, 22], [9, 22], [9, 22], [9, 22], [9, 22]],
    hours_note: 'Tue–Sun 9 AM – 10 PM · Mon 2 PM – 10 PM',
    amenities: ['Covered Bays', 'Floodlights', 'Club Rental', 'Putting Green'],
    rating: 4.6, is_featured: true, image_color: '#123B52',
    image_url: 'https://tropicanagolf.com/dist/frontend/images/directory/driving-range.png',
    image_credit: '© Tropicana Golf & Country Resort', image_page: 'https://tropicanagolf.com/directory',
    image_is_illustrative: false, maps_query: 'Tropicana GCC Driving Range Petaling Jaya',
  },
  {
    id: 'r3',
    name: 'Saujana Golf Academy',
    short_name: 'Saujana',
    location: 'Subang, Shah Alam',
    state: 'Selangor',
    description: 'Resort academy with a 300-yard grass range, putting greens and practice bunkers, close to Subang airport.',
    bucket_price: 20, bucket_balls: 100, non_peak_price: 24, peak_price: 30,
    price_source: 'estimated',
    price_note: 'Estimate. The only figure found online (RM 20 per 100 balls) is a very old forum report.',
    source_url: 'http://www.mygolf.com.my/forum/archive/index.php/t-14839.html',
    opening_hours: every([7, 21]), hours_note: 'Daily 7 AM – 9 PM (estimated)',
    amenities: ['300-yard Range', 'Grass Tees', 'Bunkers', 'Putting Greens', 'Coaching'],
    rating: 4.7, is_featured: true, image_color: '#3A2A12',
    image_url: commons(F.saujana), image_credit: 'Saujana entrance · Wikimedia Commons', image_page: commonsPage(F.saujana),
    image_is_illustrative: false, maps_query: 'Saujana Golf and Country Club',
  },
  {
    id: 'r4',
    name: 'Horizon Hills Golf & Country Club',
    short_name: 'Horizon Hills',
    location: 'Iskandar Puteri, Johor',
    state: 'Johor',
    description: 'Quiet hillside club in Iskandar Puteri with an open-air practice range and a relaxed weekend crowd.',
    bucket_price: 15, bucket_balls: 100, non_peak_price: 18, peak_price: 23,
    price_source: 'estimated',
    price_note: 'Estimate. No published range price found; set slightly below Klang Valley ranges.',
    source_url: null,
    opening_hours: every([7, 20]), hours_note: 'Daily 6:30 AM – 8 PM',
    amenities: ['Open-air Range', 'Grass Tees', 'Clubhouse', 'Parking'],
    rating: 4.5, is_featured: false, image_color: '#2B1640',
    image_url: 'https://hhgcc.com.my/wp-content/uploads/2022/02/golf-slider-min.jpg',
    image_credit: '© Horizon Hills Golf & Country Club', image_page: 'https://hhgcc.com.my/',
    image_is_illustrative: false, maps_query: 'Horizon Hills Golf and Country Club Iskandar Puteri',
  },
  {
    id: 'r5',
    name: 'Bukit Jalil Golf & Country Resort',
    short_name: 'Bukit Jalil',
    location: 'Bukit Jalil, Kuala Lumpur',
    state: 'Kuala Lumpur',
    description: 'Large covered range next to the National Sports Complex. The best value in KL for an after-work session.',
    bucket_price: 12, bucket_balls: 100, non_peak_price: 14, peak_price: 18,
    price_source: 'published',
    price_note: 'RM 12 for 100 balls, RM 7 for 50 (KL range directory).',
    source_url: 'https://deemples.com/blog/driving-ranges-in-kuala-lumpur',
    opening_hours: [[10, 22], [14, 22], [14, 22], [14, 22], [14, 22], [14, 22], [10, 22]],
    hours_note: 'Mon–Fri 2 PM – 10 PM · Weekends 10 AM – 10 PM',
    amenities: ['Covered Bays', 'Floodlights', 'Pro Shop', 'Parking'],
    rating: 4.4, is_featured: false, image_color: '#40121C',
    image_url: commons(F.skyRange), image_credit: 'Illustrative photo · Kbseah · Wikimedia Commons', image_page: commonsPage(F.skyRange),
    image_is_illustrative: true, maps_query: 'Bukit Jalil Golf and Country Resort',
  },
  {
    id: 'r6',
    name: 'Penang Golf Club',
    short_name: 'Penang GC',
    location: 'Bukit Jambul, Bayan Lepas',
    state: 'Penang',
    description: 'Two-deck range at the Bukit Jambul club, open late, a short drive from Penang airport.',
    bucket_price: 17.3, bucket_balls: 100, non_peak_price: 21, peak_price: 26,
    price_source: 'published',
    price_note: 'Non-members RM 17.30 for 100 balls, RM 8.65 for 50 (club website, incl. SST).',
    source_url: 'https://penanggolfclub.com.my/golf/driving-golf/',
    opening_hours: [[7, 22], [10, 22], [7, 22], [7, 22], [7, 22], [7, 22], [7, 22]],
    hours_note: 'Mon 10 AM – 11 PM · Tue–Sun 7 AM – 11 PM (bookable until 10 PM)',
    amenities: ['Grass Range', 'Club Rental', 'Clubhouse'],
    rating: 4.5, is_featured: false, image_color: '#103A3A',
    image_url: 'https://penanggolfclub.com.my/wp-content/uploads/2024/07/PGC-Driving-Range-227-2560-x-1707-px-1024x683.png',
    image_credit: '© Penang Golf Club', image_page: 'https://penanggolfclub.com.my/',
    image_is_illustrative: false, maps_query: 'Penang Golf Club Bukit Jambul',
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
  { id: 'p1', title: 'Weekday mornings', body: 'Non-peak rates from RM 14/hour before 5 PM.', icon: 'sunny' as const },
  { id: 'p2', title: 'Try TrackMan', body: 'Ball speed, spin and carry on every shot.', icon: 'analytics' as const },
  { id: 'p3', title: 'New to golf?', body: 'Start with the Tips tab: grip, stance and a first-session plan.', icon: 'school' as const },
];
