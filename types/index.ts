export type BayType = 'standard' | 'trackman' | 'premium';
export type BookingStatus = 'confirmed' | 'cancelled' | 'completed';
export type AddOnCategory = 'equipment' | 'analytics' | 'coaching' | 'refreshment';

export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  role: 'user' | 'admin';
  handicap_level: string;
}

export interface DrivingRange {
  id: string;
  name: string;
  location: string;
  state: string;
  description: string;
  non_peak_price: number; // MYR per hour, standard bay
  peak_price: number; // MYR per hour, standard bay
  amenities: string[];
  rating: number;
  is_featured: boolean;
  image_color: string;
}

export interface Bay {
  id: string;
  range_id: string;
  bay_number: number;
  bay_type: BayType;
  is_trackman: boolean;
  status: 'available' | 'maintenance';
}

export interface AddOn {
  id: string;
  name: string;
  price: number;
  category: AddOnCategory;
}

export interface Booking {
  id: string;
  user_id: string;
  range_id: string;
  bay_id: string;
  booking_date: string; // YYYY-MM-DD
  start_hour: number; // 7..21
  duration_hours: number;
  player_count: number;
  add_on_ids: string[];
  total_price: number;
  status: BookingStatus;
  qr_code: string;
  created_at: string;
}

export interface BookingWithDetails extends Booking {
  range: DrivingRange;
  bay: Bay;
}

export interface BookingInput {
  range_id: string;
  bay_id: string;
  booking_date: string;
  start_hour: number;
  duration_hours: number;
  player_count: number;
  add_on_ids: string[];
}

export interface Slot {
  start_hour: number;
  duration_hours: number;
}
