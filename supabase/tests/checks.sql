-- Database rules: run after auth_stub.sql and schema.sql. Any failed
-- assert stops psql (ON_ERROR_STOP) and fails CI.
insert into auth.users values
  ('00000000-0000-0000-0000-000000000001', 'golfer@example.com', '{"full_name":"Test Golfer"}');

do $$
declare
  u uuid := '00000000-0000-0000-0000-000000000001';
  r uuid;
  bay uuid;
  price numeric;
begin
  assert (select count(*) from public.profiles where id = u) = 1, 'profile is created on sign-up';
  assert (select count(*) from public.driving_ranges) = 6, 'six ranges are seeded';
  assert (select count(*) from public.bays) = 72, 'twelve bays per range';

  select id into r from public.driving_ranges where short_name = 'Tropicana';
  select id into bay from public.bays where range_id = r and bay_number = 9; -- TrackMan

  -- 2026-12-07 is a Monday; Tropicana opens at 2 PM on Mondays.
  begin
    insert into public.bookings (user_id, range_id, bay_id, booking_date, start_hour, duration_hours, player_count, qr_code)
    values (u, r, bay, '2026-12-07', 10, 1, 1, 'RG-TEST01');
    raise exception 'booking outside opening hours was accepted';
  exception when raise_exception then
    assert sqlerrm like 'Outside opening hours%', 'unexpected error: ' || sqlerrm;
  end;

  -- The server sets the price: 4 PM off-peak 22 x 1.5 + 5 PM peak 28 x 1.5 = 75.
  insert into public.bookings (user_id, range_id, bay_id, booking_date, start_hour, duration_hours, player_count, qr_code, total_price)
  values (u, r, bay, '2026-12-07', 16, 2, 1, 'RG-TEST02', 1)
  returning total_price into price;
  assert price = 75, 'server-side price is 75, got ' || price;

  -- The same bay cannot be double-booked.
  begin
    insert into public.bookings (user_id, range_id, bay_id, booking_date, start_hour, duration_hours, player_count, qr_code)
    values (u, r, bay, '2026-12-07', 17, 1, 1, 'RG-TEST03');
    raise exception 'overlapping booking was accepted';
  exception when exclusion_violation then null;
  end;

  -- A bay from another range is rejected.
  begin
    insert into public.bookings (user_id, range_id, bay_id, booking_date, start_hour, duration_hours, player_count, qr_code)
    values (u, (select id from public.driving_ranges where short_name = 'Saujana'), bay, '2026-12-08', 10, 1, 1, 'RG-TEST04');
    raise exception 'bay from another range was accepted';
  exception when raise_exception then
    assert sqlerrm = 'Bay does not belong to this range', 'unexpected error: ' || sqlerrm;
  end;

  raise notice 'All database checks passed';
end $$;
