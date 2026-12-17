create type public.app_role as enum ('admin', 'worker');
create type public.reel_status as enum ('in_stock', 'processing', 'completed', 'delivered');

-- roles
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select, insert, delete on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid())
$$;
revoke execute on function public.is_staff() from public, anon;
grant execute on function public.is_staff() to authenticated, service_role;

create policy "Read own roles or all as admin" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admin grants worker role" on public.user_roles for insert to authenticated
  with check (role = 'worker' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admin removes worker role" on public.user_roles for delete to authenticated
  using (role = 'worker' and (select public.has_role((select auth.uid()), 'admin')));

-- profiles
create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique,
  display_name text,
  email text,
  created_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Read own profile or all as admin" on public.profiles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Insert own profile" on public.profiles for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "Update own profile" on public.profiles for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- delivered batches (one per ml size closure, deleted after 30 days)
create table public.delivered_batches (
  id uuid primary key default gen_random_uuid(),
  ml_size integer not null,
  delivered_at timestamptz not null default now(),
  delivered_by uuid
);
create index delivered_batches_delivered_at_idx on public.delivered_batches (delivered_at);
grant select on public.delivered_batches to authenticated;
grant all on public.delivered_batches to service_role;
alter table public.delivered_batches enable row level security;
create policy "Admin reads delivered batches" on public.delivered_batches for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- reels
create table public.reels (
  id uuid primary key default gen_random_uuid(),
  reel_no text not null unique,
  company text not null check (company in ('WC PRIME', 'SPB PRIME', 'WC FRIMA', 'ITC BIO MINI')),
  size text not null check (char_length(size) between 1 and 50),
  weight_kg numeric(10,2) not null check (weight_kg > 0),
  cm numeric(10,2) not null check (cm > 0),
  status public.reel_status not null default 'in_stock',
  die_no text,
  ml_size integer check (ml_size is null or ml_size > 0),
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  started_by uuid,
  started_at timestamptz,
  completed_by uuid,
  completed_at timestamptz,
  batch_id uuid references public.delivered_batches(id) on delete cascade,
  check (char_length(reel_no) between 1 and 50)
);
create index reels_status_ml_idx on public.reels (status, ml_size);
create index reels_batch_id_idx on public.reels (batch_id);
grant select, insert, update, delete on public.reels to authenticated;
grant all on public.reels to service_role;
alter table public.reels enable row level security;
create policy "Admin sees all reels, workers only active ones" on public.reels for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'))
     or ((select public.has_role((select auth.uid()), 'worker')) and status in ('processing', 'completed')));
create policy "Staff add reels to stock" on public.reels for insert to authenticated
  with check ((select public.is_staff()) and created_by = (select auth.uid())
     and status = 'in_stock' and die_no is null and ml_size is null and batch_id is null
     and started_at is null and completed_at is null);
create policy "Admin edits reels" on public.reels for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin deletes reels" on public.reels for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- packing lines
create table public.pack_entries (
  id uuid primary key default gen_random_uuid(),
  ml_size integer not null check (ml_size > 0),
  bundle_weight_kg numeric(10,2) not null check (bundle_weight_kg > 0),
  bundle_count integer not null check (bundle_count > 0),
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  batch_id uuid references public.delivered_batches(id) on delete cascade
);
create index pack_entries_ml_idx on public.pack_entries (ml_size) where batch_id is null;
create index pack_entries_batch_id_idx on public.pack_entries (batch_id);
grant select, insert, delete on public.pack_entries to authenticated;
grant all on public.pack_entries to service_role;
alter table public.pack_entries enable row level security;
create policy "Staff read open packing lines" on public.pack_entries for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'))
     or ((select public.has_role((select auth.uid()), 'worker')) and batch_id is null));
create policy "Staff add packing lines" on public.pack_entries for insert to authenticated
  with check ((select public.is_staff()) and created_by = (select auth.uid()) and batch_id is null);
create policy "Remove own open packing lines" on public.pack_entries for delete to authenticated
  using (batch_id is null and ((select public.has_role((select auth.uid()), 'admin'))
     or ((select public.is_staff()) and created_by = (select auth.uid()))));

-- wastage
create table public.wastage_entries (
  id uuid primary key default gen_random_uuid(),
  ml_size integer not null check (ml_size > 0),
  weight_kg numeric(10,2) not null check (weight_kg > 0),
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  batch_id uuid references public.delivered_batches(id) on delete cascade
);
create index wastage_entries_ml_idx on public.wastage_entries (ml_size) where batch_id is null;
create index wastage_entries_batch_id_idx on public.wastage_entries (batch_id);
grant select, insert, delete on public.wastage_entries to authenticated;
grant all on public.wastage_entries to service_role;
alter table public.wastage_entries enable row level security;
create policy "Staff read open wastage" on public.wastage_entries for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'))
     or ((select public.has_role((select auth.uid()), 'worker')) and batch_id is null));
create policy "Staff add wastage" on public.wastage_entries for insert to authenticated
  with check ((select public.is_staff()) and created_by = (select auth.uid()) and batch_id is null);
create policy "Remove own open wastage" on public.wastage_entries for delete to authenticated
  using (batch_id is null and ((select public.has_role((select auth.uid()), 'admin'))
     or ((select public.is_staff()) and created_by = (select auth.uid()))));

-- deliveries (owner only)
create table public.deliveries (
  id uuid primary key default gen_random_uuid(),
  ml_size integer not null check (ml_size > 0),
  bundle_weight_kg numeric(10,2) not null check (bundle_weight_kg > 0),
  bundle_count integer not null check (bundle_count > 0),
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  batch_id uuid references public.delivered_batches(id) on delete cascade
);
create index deliveries_ml_idx on public.deliveries (ml_size) where batch_id is null;
create index deliveries_batch_id_idx on public.deliveries (batch_id);
grant select, delete on public.deliveries to authenticated;
grant all on public.deliveries to service_role;
alter table public.deliveries enable row level security;
create policy "Admin reads deliveries" on public.deliveries for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin removes open deliveries" on public.deliveries for delete to authenticated
  using (batch_id is null and (select public.has_role((select auth.uid()), 'admin')));

-- look up one reel by number (workers cannot list the stock)
create or replace function public.lookup_reel(_reel_no text)
returns setof public.reels language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_staff() then raise exception 'Not allowed'; end if;
  return query select * from public.reels where reel_no = upper(btrim(_reel_no)) and status <> 'delivered';
end $$;

create or replace function public.start_production(_reel_no text, _die_no text, _ml_size integer)
returns public.reels language plpgsql security definer set search_path = public as $$
declare r public.reels;
begin
  if not public.is_staff() then raise exception 'Not allowed'; end if;
  if _die_no is null or char_length(btrim(_die_no)) not between 1 and 50 then raise exception 'Enter the die number'; end if;
  if _ml_size is null or _ml_size <= 0 or _ml_size > 100000 then raise exception 'Enter a valid ml size'; end if;
  update public.reels set status = 'processing', die_no = btrim(_die_no), ml_size = _ml_size,
         started_by = auth.uid(), started_at = now()
   where reel_no = upper(btrim(_reel_no)) and status = 'in_stock'
   returning * into r;
  if r.id is null then raise exception 'This reel is not in stock or is already in production'; end if;
  return r;
end $$;

create or replace function public.complete_production(_reel_id uuid)
returns public.reels language plpgsql security definer set search_path = public as $$
declare r public.reels;
begin
  if not public.is_staff() then raise exception 'Not allowed'; end if;
  update public.reels set status = 'completed', completed_by = auth.uid(), completed_at = now()
   where id = _reel_id and status = 'processing' returning * into r;
  if r.id is null then raise exception 'This reel is not in production'; end if;
  return r;
end $$;

create or replace function public.record_delivery(_ml_size integer, _bundle_weight_kg numeric, _bundle_count integer)
returns void language plpgsql security definer set search_path = public as $$
declare packed integer; delivered integer;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Only the owner can record deliveries'; end if;
  if _bundle_count is null or _bundle_count <= 0 then raise exception 'Enter how many bundles were delivered'; end if;
  perform pg_advisory_xact_lock(hashtext('delivery'), _ml_size);
  select coalesce(sum(bundle_count), 0) into packed from public.pack_entries
   where batch_id is null and ml_size = _ml_size and bundle_weight_kg = _bundle_weight_kg;
  select coalesce(sum(bundle_count), 0) into delivered from public.deliveries
   where batch_id is null and ml_size = _ml_size and bundle_weight_kg = _bundle_weight_kg;
  if _bundle_count > packed - delivered then
    raise exception 'Only % bundles of this weight are packed and not yet delivered', packed - delivered;
  end if;
  insert into public.deliveries (ml_size, bundle_weight_kg, bundle_count, created_by)
  values (_ml_size, _bundle_weight_kg, _bundle_count, auth.uid());
end $$;

create or replace function public.mark_ml_delivered(_ml_size integer)
returns uuid language plpgsql security definer set search_path = public as $$
declare b uuid; packed integer; delivered integer;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Only the owner can mark as delivered'; end if;
  perform pg_advisory_xact_lock(hashtext('delivery'), _ml_size);
  if not exists (select 1 from public.reels where status = 'completed' and ml_size = _ml_size) then
    raise exception 'No completed reels for this ml size';
  end if;
  select coalesce(sum(bundle_count), 0) into packed from public.pack_entries where batch_id is null and ml_size = _ml_size;
  select coalesce(sum(bundle_count), 0) into delivered from public.deliveries where batch_id is null and ml_size = _ml_size;
  if packed = 0 then raise exception 'Nothing has been packed for this ml size yet'; end if;
  if delivered < packed then raise exception '% packed bundles are not delivered yet', packed - delivered; end if;
  insert into public.delivered_batches (ml_size, delivered_by) values (_ml_size, auth.uid()) returning id into b;
  update public.reels set status = 'delivered', batch_id = b where status = 'completed' and ml_size = _ml_size;
  update public.pack_entries set batch_id = b where batch_id is null and ml_size = _ml_size;
  update public.wastage_entries set batch_id = b where batch_id is null and ml_size = _ml_size;
  update public.deliveries set batch_id = b where batch_id is null and ml_size = _ml_size;
  return b;
end $$;

-- reel counts by status; runs as the caller, so only the owner gets the full picture
create or replace function public.reel_counts()
returns table (status public.reel_status, reel_count bigint, total_weight_kg numeric)
language sql stable security invoker set search_path = public as $$
  select status, count(*), coalesce(sum(weight_kg), 0) from public.reels group by status
$$;

create or replace function public.purge_delivered()
returns void language sql security definer set search_path = public as $$
  delete from public.delivered_batches where delivered_at < now() - interval '30 days'
$$;

revoke execute on function public.lookup_reel(text), public.start_production(text, text, integer),
  public.complete_production(uuid), public.record_delivery(integer, numeric, integer),
  public.mark_ml_delivered(integer), public.reel_counts(), public.purge_delivered() from public, anon;
grant execute on function public.lookup_reel(text), public.start_production(text, text, integer),
  public.complete_production(uuid), public.record_delivery(integer, numeric, integer),
  public.mark_ml_delivered(integer), public.reel_counts() to authenticated, service_role;
grant execute on function public.purge_delivered() to service_role;

-- owner account
insert into public.user_roles (user_id, role)
values ('ef92fe88-6652-46df-b096-69fe7d458e9e', 'admin')
on conflict (user_id, role) do nothing;
insert into public.profiles (user_id, display_name, email)
values ('ef92fe88-6652-46df-b096-69fe7d458e9e', 'GOWTHAM .M', 'gowthamschoolgp@gmail.com')
on conflict (user_id) do nothing;