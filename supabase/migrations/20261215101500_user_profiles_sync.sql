-- Migration: public.user_profiles structure, auto-sync trigger, RLS and schema cache reload

create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  full_name text not null default '',
  email text not null default '',
  wake_time time not null default '07:00',
  sleep_time time not null default '23:00',
  water_goal_ml integer not null default 2000 check (water_goal_ml between 500 and 10000),
  water_reminder_enabled boolean not null default false,
  water_reminder_interval_min integer not null default 60 check (water_reminder_interval_min between 15 and 360),
  calorie_goal integer not null default 2000 check (calorie_goal between 800 and 8000),
  protein_goal_g numeric(6,1) not null default 120,
  carbs_goal_g numeric(6,1) not null default 220,
  fat_goal_g numeric(6,1) not null default 65,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- If table already existed with user_id / display_name, ensure required columns exist
alter table public.user_profiles
  add column if not exists full_name text not null default '',
  add column if not exists email text not null default '',
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

alter table public.user_profiles enable row level security;
grant select, insert, update, delete on table public.user_profiles to authenticated;

drop policy if exists "Users manage own profile" on public.user_profiles;
create policy "Users manage own profile"
  on public.user_profiles
  for all
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Automatically create profile row when a new user signs up in auth.users
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.user_profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'display_name', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do update
  set
    full_name = case
      when excluded.full_name <> '' then excluded.full_name
      else public.user_profiles.full_name
    end,
    email = coalesce(nullif(excluded.email, ''), public.user_profiles.email),
    updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Backfill profiles for any existing auth.users without erasing existing data
insert into public.user_profiles (id, full_name, email)
select
  u.id,
  coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'display_name', ''),
  coalesce(u.email, '')
from auth.users u
on conflict (id) do nothing;

-- Reload PostgREST schema cache so the API recognizes public.user_profiles immediately
notify pgrst, 'reload schema';
