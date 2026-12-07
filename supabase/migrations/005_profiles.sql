-- Run this in the Supabase SQL Editor.

begin;

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 100),
  display_name text not null default '' check (char_length(display_name) <= 40),
  job_title text check (char_length(job_title) <= 60),
  clinic_name text check (char_length(clinic_name) <= 100),
  phone text check (char_length(phone) <= 30),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
grant select, insert, update on public.profiles to authenticated;
create policy "Users can read their own profile" on public.profiles for select using (id = auth.uid());
create policy "Users can create their own profile" on public.profiles for insert with check (id = auth.uid());
create policy "Users can update their own profile" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

create function public.set_profile_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_profile_updated_at
before update on public.profiles
for each row execute function public.set_profile_updated_at();

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, display_name)
  values (
    new.id,
    left(coalesce(nullif(btrim(new.raw_user_meta_data->>'full_name'), ''), btrim(new.raw_user_meta_data->>'name'), ''), 100),
    left(coalesce(btrim(new.raw_user_meta_data->>'display_name'), ''), 40)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger seed_profile_on_signup
after insert on auth.users
for each row execute function public.handle_new_user();

insert into public.profiles (id, full_name, display_name)
select
  id,
  left(coalesce(nullif(btrim(raw_user_meta_data->>'full_name'), ''), btrim(raw_user_meta_data->>'name'), ''), 100),
  left(coalesce(btrim(raw_user_meta_data->>'display_name'), ''), 40)
from auth.users
on conflict (id) do nothing;

commit;
