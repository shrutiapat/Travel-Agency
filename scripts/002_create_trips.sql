-- Create trips table for storing AI-generated itineraries
create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  country text not null,
  travel_style text not null, -- adventure, luxury, budget, cultural, etc.
  interests text[] not null, -- array of interests
  group_type text not null, -- solo, couple, family, friends
  budget_range text not null, -- budget, mid-range, luxury
  duration_days integer not null,
  itinerary jsonb not null, -- AI-generated itinerary data
  estimated_cost decimal(10,2),
  created_by uuid references auth.users(id) on delete cascade,
  is_public boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.trips enable row level security;

-- RLS policies for trips
create policy "trips_select_public"
  on public.trips for select
  using (is_public = true or auth.uid() = created_by);

create policy "trips_select_own"
  on public.trips for select
  using (auth.uid() = created_by);

create policy "trips_insert_own"
  on public.trips for insert
  with check (auth.uid() = created_by);

create policy "trips_update_own"
  on public.trips for update
  using (auth.uid() = created_by);

create policy "trips_delete_own"
  on public.trips for delete
  using (auth.uid() = created_by);
