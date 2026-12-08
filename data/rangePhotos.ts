// require() of an image returns a numeric asset id (native) or a URI (web).

// Photos bundled with the app, so they show offline and never depend on a
// remote host. Keyed by short_name so Supabase rows (with UUID ids) match too.
// Credits and sources are in data/sample.ts (image_credit / image_page).
export const RANGE_PHOTOS: Record<string, number> = {
  'TPC Kuala Lumpur': require('../assets/ranges/tpc.jpg'),
  Tropicana: require('../assets/ranges/tropicana.jpg'),
  Saujana: require('../assets/ranges/saujana.jpg'),
  'Horizon Hills': require('../assets/ranges/horizon-hills.jpg'),
  'Bukit Jalil': require('../assets/ranges/bukit-jalil.jpg'),
  'Penang GC': require('../assets/ranges/penang.jpg'),
};
