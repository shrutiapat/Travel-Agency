-- Create admin_users table for admin dashboard access
create table if not exists public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin', -- admin, super_admin
  permissions text[] not null default array['read_bookings', 'manage_trips'],
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.admin_users enable row level security;

-- RLS policies for admin_users
create policy "admin_users_select_own"
  on public.admin_users for select
  using (auth.uid() = id);

-- Function to check if user is admin
create or replace function public.is_admin(user_id uuid)
returns boolean
language plpgsql
security definer
as $$
begin
  return exists (
    select 1 from public.admin_users
    where admin_users.id = user_id
  );
end;
$$;
