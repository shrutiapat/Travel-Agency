-- Create bookings table for trip reservations
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references public.trips(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  status text not null default 'pending', -- pending, confirmed, cancelled, completed
  booking_date date not null,
  end_date date not null,
  travelers_count integer not null default 1,
  total_cost decimal(10,2) not null,
  special_requests text,
  contact_email text not null,
  contact_phone text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.bookings enable row level security;

-- RLS policies for bookings
create policy "bookings_select_own"
  on public.bookings for select
  using (auth.uid() = user_id);

create policy "bookings_insert_own"
  on public.bookings for insert
  with check (auth.uid() = user_id);

create policy "bookings_update_own"
  on public.bookings for update
  using (auth.uid() = user_id);

-- Admin policy for viewing all bookings (will be used in admin dashboard)
create policy "bookings_admin_select"
  on public.bookings for select
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
      and profiles.email in ('admin@travelagency.com') -- Add admin emails here
    )
  );
