-- RangeGo database schema for Supabase.
-- Run once in the Supabase SQL Editor on a new project.

create extension if not exists btree_gist;

-- ── Tables ──────────────────────────────────────────────────────────────────

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  email text not null default '',
  role text not null default 'user' check (role in ('user', 'admin')),
  handicap_level text not null default '',
  created_at timestamptz not null default now()
);

create table public.driving_ranges (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  short_name text not null,
  location text not null,
  state text not null,
  description text not null default '',
  -- Walk-in ball price as published by the range (or estimated, see price_source).
  bucket_price numeric(8, 2) check (bucket_price > 0),
  bucket_balls int check (bucket_balls > 0),
  -- Hourly bay rates derived from the bucket price (about 120 balls an hour).
  non_peak_price numeric(8, 2) not null check (non_peak_price > 0),
  peak_price numeric(8, 2) not null check (peak_price > 0),
  price_source text not null default 'estimated' check (price_source in ('published', 'estimated')),
  price_note text not null default '',
  source_url text,
  -- Seven [open, close] hour pairs, Sunday first. Bookings must fit inside them.
  opening_hours jsonb not null default '[[7,22],[7,22],[7,22],[7,22],[7,22],[7,22],[7,22]]'
    check (jsonb_typeof(opening_hours) = 'array' and jsonb_array_length(opening_hours) = 7),
  hours_note text not null default '',
  amenities text[] not null default '{}',
  rating numeric(2, 1) not null default 4.5,
  is_featured boolean not null default false,
  image_color text not null default '#1C1C1E',
  image_url text,
  image_credit text not null default '',
  image_page text,
  image_is_illustrative boolean not null default false,
  maps_query text not null default '',
  created_at timestamptz not null default now()
);

create table public.bays (
  id uuid primary key default gen_random_uuid(),
  range_id uuid not null references public.driving_ranges (id) on delete cascade,
  bay_number int not null,
  bay_type text not null check (bay_type in ('standard', 'trackman', 'premium')),
  is_trackman boolean not null default false,
  status text not null default 'available' check (status in ('available', 'maintenance')),
  unique (range_id, bay_number)
);
create index bays_range_idx on public.bays (range_id);

create table public.add_ons (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price numeric(8, 2) not null check (price >= 0),
  category text not null check (category in ('equipment', 'analytics', 'coaching', 'refreshment'))
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  range_id uuid not null references public.driving_ranges (id),
  bay_id uuid not null references public.bays (id),
  booking_date date not null,
  start_hour int not null check (start_hour between 7 and 21),
  duration_hours int not null check (duration_hours between 1 and 3),
  player_count int not null default 1 check (player_count between 1 and 4),
  add_on_ids uuid[] not null default '{}',
  total_price numeric(10, 2) not null default 0,
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled', 'completed')),
  qr_code text not null unique,
  created_at timestamptz not null default now(),
  check (start_hour + duration_hours <= 22),
  -- No two active bookings may overlap on the same bay.
  exclude using gist (
    bay_id with =,
    booking_date with =,
    int4range(start_hour, start_hour + duration_hours) with &&
  ) where (status <> 'cancelled')
);
create index bookings_user_idx on public.bookings (user_id, booking_date);

-- ── Helpers ─────────────────────────────────────────────────────────────────

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Create a profile row when someone signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- The server works out the price, so the app cannot send a different total.
-- Peak hours are 17:00-22:00. TrackMan bays cost 1.5x, premium bays 2x.
create or replace function public.set_booking_price()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  r public.driving_ranges;
  b public.bays;
  mult numeric;
  bay_total numeric := 0;
  addon_total numeric := 0;
  h int;
  open_h int;
  close_h int;
begin
  select * into b from public.bays where id = new.bay_id;
  if b.id is null or b.range_id <> new.range_id then
    raise exception 'Bay does not belong to this range';
  end if;
  select * into r from public.driving_ranges where id = new.range_id;

  open_h := (r.opening_hours -> extract(dow from new.booking_date)::int ->> 0)::int;
  close_h := (r.opening_hours -> extract(dow from new.booking_date)::int ->> 1)::int;
  if new.status <> 'cancelled' and (new.start_hour < open_h or new.start_hour + new.duration_hours > close_h) then
    raise exception 'Outside opening hours for %', r.short_name;
  end if;

  mult := case b.bay_type when 'trackman' then 1.5 when 'premium' then 2 else 1 end;
  for h in new.start_hour .. new.start_hour + new.duration_hours - 1 loop
    bay_total := bay_total + (case when h >= 17 then r.peak_price else r.non_peak_price end) * mult;
  end loop;

  select coalesce(sum(price), 0) into addon_total from public.add_ons where id = any (new.add_on_ids);
  new.total_price := bay_total + addon_total;
  return new;
end;
$$;

create trigger bookings_set_price
  before insert or update of bay_id, range_id, booking_date, start_hour, duration_hours, add_on_ids on public.bookings
  for each row execute function public.set_booking_price();

-- Taken slots on a bay for a date, without revealing who booked them.
create or replace function public.get_taken_slots(p_bay_id uuid, p_date date, p_exclude_booking uuid default null)
returns table (start_hour int, duration_hours int)
language sql stable security definer set search_path = public as $$
  select b.start_hour, b.duration_hours
  from public.bookings b
  where b.bay_id = p_bay_id
    and b.booking_date = p_date
    and b.status <> 'cancelled'
    and (p_exclude_booking is null or b.id <> p_exclude_booking);
$$;

grant execute on function public.get_taken_slots(uuid, date, uuid) to authenticated;

-- ── Row Level Security ──────────────────────────────────────────────────────

alter table public.profiles enable row level security;
alter table public.driving_ranges enable row level security;
alter table public.bays enable row level security;
alter table public.add_ons enable row level security;
alter table public.bookings enable row level security;

-- Profiles: users see and edit only their own. They cannot change their role.
create policy "own profile read" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "own profile update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "admin profiles" on public.profiles for all using (public.is_admin()) with check (public.is_admin());
revoke update on public.profiles from authenticated;
grant update (full_name, phone, handicap_level) on public.profiles to authenticated;

-- Ranges, bays and add-ons: anyone can read, only admins can change.
create policy "ranges read" on public.driving_ranges for select using (true);
create policy "ranges admin" on public.driving_ranges for all using (public.is_admin()) with check (public.is_admin());
create policy "bays read" on public.bays for select using (true);
create policy "bays admin" on public.bays for all using (public.is_admin()) with check (public.is_admin());
create policy "add_ons read" on public.add_ons for select using (true);
create policy "add_ons admin" on public.add_ons for all using (public.is_admin()) with check (public.is_admin());

-- Bookings: users see and create their own. They can change or cancel only
-- confirmed bookings, and cannot mark them completed.
create policy "own bookings read" on public.bookings for select using (user_id = auth.uid() or public.is_admin());
create policy "own bookings insert" on public.bookings for insert
  with check (user_id = auth.uid() and status = 'confirmed');
create policy "own bookings update" on public.bookings for update
  using (user_id = auth.uid() and status = 'confirmed')
  with check (user_id = auth.uid() and status in ('confirmed', 'cancelled'));
create policy "admin bookings" on public.bookings for all using (public.is_admin()) with check (public.is_admin());
revoke update on public.bookings from authenticated;
grant update (range_id, bay_id, booking_date, start_hour, duration_hours, player_count, add_on_ids, status)
  on public.bookings to authenticated;

-- ── Sample data ─────────────────────────────────────────────────────────────

-- Generated from data/sample.ts so demo mode and Supabase show the same ranges.
insert into public.driving_ranges
  (name, short_name, location, state, description, bucket_price, bucket_balls, non_peak_price, peak_price, price_source, price_note, source_url, opening_hours, hours_note, amenities, rating, is_featured, image_color, image_url, image_credit, image_page, image_is_illustrative, maps_query)
values
  ('TPC Kuala Lumpur Driving Range',
   'TPC Kuala Lumpur',
   'Bukit Kiara, Kuala Lumpur',
   'Kuala Lumpur',
   'The former KLGCC range: a three-storey, 78-bay floodlit facility minutes from Mont Kiara, with a cashless ball system.',
   60,
   240,
   30,
   38,
   'published',
   'Guest rate RM 60 for 240 balls (TPC press release, 2019).',
   'https://tpc.com/press-releases/tpc-kuala-lumpurs-cashless-driving-range-reopens/',
   '[[7,22],[7,22],[7,22],[7,22],[7,22],[7,22],[7,22]]'::jsonb,
   'Daily 6:30 AM – 10 PM',
   array['78 Bays', 'Three Storeys', 'Floodlights', 'Cashless Balls', 'Pro Shop', 'Café']::text[],
   4.8,
   true,
   '#0B3D2E',
   'https://commons.wikimedia.org/wiki/Special:FilePath/KLGCC%20-%20panoramio.jpg?width=1280',
   'KLGCC (Panoramio) · Wikimedia Commons',
   'https://commons.wikimedia.org/wiki/File:KLGCC_-_panoramio.jpg',
   false,
   'TPC Kuala Lumpur driving range'),
  ('Tropicana GCC Driving Range',
   'Tropicana',
   'Jalan TR 8/3, Petaling Jaya',
   'Selangor',
   'Covered two-level range next to Tropicana Golf & Country Resort, with club rental at the counter.',
   18,
   100,
   22,
   28,
   'published',
   'RM 18 for 100 balls, non-members (range guides, 2023–2026).',
   'https://myweekendplan.asia/top-best-golf-driving-ranges-in-kl-selangor/',
   '[[9,22],[14,22],[9,22],[9,22],[9,22],[9,22],[9,22]]'::jsonb,
   'Tue–Sun 9 AM – 10 PM · Mon 2 PM – 10 PM',
   array['Covered Bays', 'Floodlights', 'Club Rental', 'Putting Green']::text[],
   4.6,
   true,
   '#123B52',
   'https://commons.wikimedia.org/wiki/Special:FilePath/Sky%20Range%20elevated%20golf%20driving%20range.jpg?width=1280',
   'Illustrative photo · Kbseah · Wikimedia Commons',
   'https://commons.wikimedia.org/wiki/File:Sky_Range_elevated_golf_driving_range.jpg',
   true,
   'Tropicana GCC Driving Range Petaling Jaya'),
  ('Saujana Golf Academy',
   'Saujana',
   'Subang, Shah Alam',
   'Selangor',
   'Resort academy with a 300-yard grass range, putting greens and practice bunkers, close to Subang airport.',
   20,
   100,
   24,
   30,
   'estimated',
   'Estimate. The only figure found online (RM 20 per 100 balls) is a very old forum report.',
   'http://www.mygolf.com.my/forum/archive/index.php/t-14839.html',
   '[[7,21],[7,21],[7,21],[7,21],[7,21],[7,21],[7,21]]'::jsonb,
   'Daily 7 AM – 9 PM (estimated)',
   array['300-yard Range', 'Grass Tees', 'Bunkers', 'Putting Greens', 'Coaching']::text[],
   4.7,
   true,
   '#3A2A12',
   'https://commons.wikimedia.org/wiki/Special:FilePath/Saujanaentrance.jpg?width=1280',
   'Saujana entrance · Wikimedia Commons',
   'https://commons.wikimedia.org/wiki/File:Saujanaentrance.jpg',
   false,
   'Saujana Golf and Country Club'),
  ('Horizon Hills Golf & Country Club',
   'Horizon Hills',
   'Iskandar Puteri, Johor',
   'Johor',
   'Quiet hillside club in Iskandar Puteri with an open-air practice range and a relaxed weekend crowd.',
   15,
   100,
   18,
   23,
   'estimated',
   'Estimate. No published range price found; set slightly below Klang Valley ranges.',
   null,
   '[[7,20],[7,20],[7,20],[7,20],[7,20],[7,20],[7,20]]'::jsonb,
   'Daily 6:30 AM – 8 PM',
   array['Open-air Range', 'Grass Tees', 'Clubhouse', 'Parking']::text[],
   4.5,
   false,
   '#2B1640',
   'https://commons.wikimedia.org/wiki/Special:FilePath/Riverwalk%20Golf%20Club%20Driving%20range.jpg?width=1280',
   'Illustrative photo · Bernard Gagnon · Wikimedia Commons',
   'https://commons.wikimedia.org/wiki/File:Riverwalk_Golf_Club_Driving_range.jpg',
   true,
   'Horizon Hills Golf and Country Club Iskandar Puteri'),
  ('Bukit Jalil Golf & Country Resort',
   'Bukit Jalil',
   'Bukit Jalil, Kuala Lumpur',
   'Kuala Lumpur',
   'Large covered range next to the National Sports Complex. The best value in KL for an after-work session.',
   12,
   100,
   14,
   18,
   'published',
   'RM 12 for 100 balls, RM 7 for 50 (KL range directory).',
   'https://deemples.com/blog/driving-ranges-in-kuala-lumpur',
   '[[10,22],[14,22],[14,22],[14,22],[14,22],[14,22],[10,22]]'::jsonb,
   'Mon–Fri 2 PM – 10 PM · Weekends 10 AM – 10 PM',
   array['Covered Bays', 'Floodlights', 'Pro Shop', 'Parking']::text[],
   4.4,
   false,
   '#40121C',
   'https://commons.wikimedia.org/wiki/Special:FilePath/Bukit%20Jalil%2C%2057000%20Kuala%20Lumpur%2C%20Federal%20Territory%20of%20Kuala%20Lumpur%2C%20Malaysia%20-%20panoramio.jpg?width=1280',
   'irenja (Panoramio) · CC BY 3.0 · Wikimedia Commons',
   'https://commons.wikimedia.org/wiki/File:Bukit_Jalil%2C_57000_Kuala_Lumpur%2C_Federal_Territory_of_Kuala_Lumpur%2C_Malaysia_-_panoramio.jpg',
   false,
   'Bukit Jalil Golf and Country Resort'),
  ('Penang Golf Club',
   'Penang GC',
   'Bukit Jambul, Bayan Lepas',
   'Penang',
   'Daytime range at the Bukit Jambul club, a short drive from Penang airport.',
   8.65,
   null,
   21,
   26,
   'published',
   'From RM 8.65 per bucket, normal rate (club website). Bucket size not stated; hourly rate assumes 50 balls.',
   'https://penanggolfclub.com.my/golf/',
   '[[7,18],[7,18],[7,18],[7,18],[7,18],[7,18],[7,18]]'::jsonb,
   'Daily 7 AM – 6:30 PM',
   array['Grass Range', 'Club Rental', 'Clubhouse']::text[],
   4.5,
   false,
   '#103A3A',
   'https://commons.wikimedia.org/wiki/Special:FilePath/Driving%20range%20at%20Manston%20golf%20course%20-%20geograph.org.uk%20-%20723320.jpg?width=1280',
   'Illustrative photo · geograph.org.uk · CC BY-SA 2.0',
   'https://commons.wikimedia.org/wiki/File:Driving_range_at_Manston_golf_course_-_geograph.org.uk_-_723320.jpg',
   true,
   'Penang Golf Club Bukit Jambul');

-- Each range: bays 1-8 standard, 9-11 TrackMan, 12 premium.
insert into public.bays (range_id, bay_number, bay_type, is_trackman)
select r.id, n,
  case when n <= 8 then 'standard' when n <= 11 then 'trackman' else 'premium' end,
  n > 8
from public.driving_ranges r cross join generate_series(1, 12) as n;

insert into public.add_ons (name, price, category) values
  ('Club Rental Set', 30, 'equipment'),
  ('TrackMan Performance Analytics', 50, 'analytics'),
  ('Premium Ball Bucket (100 balls)', 25, 'equipment'),
  ('Glove & Tee Pack', 45, 'equipment'),
  ('Video Swing Analysis', 35, 'analytics'),
  ('Refreshment Package', 20, 'refreshment'),
  ('Pro Lesson Add-on (30 min)', 80, 'coaching');
