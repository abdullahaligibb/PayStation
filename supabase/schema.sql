create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  email text not null default '',
  phone text not null default '',
  avatar_url text,
  show_on_map boolean not null default false,
  latitude double precision,
  longitude double precision,
  location_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.friend_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  constraint friend_requests_not_self check (requester_id <> addressee_id),
  constraint friend_requests_unique_pair unique (requester_id, addressee_id)
);

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do update set public = true;

alter table public.profiles enable row level security;
alter table public.friend_requests enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.friend_requests to authenticated;
grant select on storage.buckets to anon, authenticated;
grant select on storage.objects to anon, authenticated;
grant insert, update on storage.objects to authenticated;

drop policy if exists "users can upload own avatar" on storage.objects;
drop policy if exists "users can update own avatar" on storage.objects;
drop policy if exists "public can view avatars" on storage.objects;

create policy "users can upload own avatar"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "users can update own avatar"
on storage.objects
for update
to authenticated
using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1])
with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "public can view avatars"
on storage.objects
for select
to public
using (bucket_id = 'avatars');

create policy "authenticated users can search profiles"
on public.profiles
for select
to authenticated
using (true);

create policy "users can create own profile"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

create policy "users can update own profile"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "users can view own friend requests"
on public.friend_requests
for select
to authenticated
using (auth.uid() = requester_id or auth.uid() = addressee_id);

create policy "users can send friend requests"
on public.friend_requests
for insert
to authenticated
with check (auth.uid() = requester_id and requester_id <> addressee_id);

create policy "addressees can respond to friend requests"
on public.friend_requests
for update
to authenticated
using (auth.uid() = addressee_id)
with check (auth.uid() = addressee_id);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
before update on public.profiles
for each row execute function public.touch_updated_at();
