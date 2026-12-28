-- Content, admin access, traffic events and image storage for the portfolio.
-- Public pages read with the publishable key, so these policies decide what visitors can see.

create schema if not exists private;
grant usage on schema private to anon, authenticated;

-- Admin access ---------------------------------------------------------------

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create function private.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;

-- Single-row tables ----------------------------------------------------------

create table public.site_profile (
  id smallint primary key default 1 check (id = 1),
  name text not null,
  monogram text not null,
  role text not null,
  supporting_role text not null,
  location text not null,
  timezone text not null,
  availability text not null,
  headline text not null,
  description text not null,
  email text not null,
  about text not null,
  education text not null,
  exploring text[] not null default '{}',
  hero_image_url text not null default '',
  image_url text not null default '',
  updated_at timestamptz not null default now()
);

create table public.site_seo (
  id smallint primary key default 1 check (id = 1),
  site_name text not null,
  url text not null,
  title text not null,
  description text not null,
  keywords text[] not null default '{}',
  image_url text not null default '/opengraph-image.png',
  updated_at timestamptz not null default now()
);

-- The seed script writes this row last, so its presence means the seed has finished.
create table public.site_settings (
  id smallint primary key default 1 check (id = 1),
  hide_incomplete_certifications boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Ordered lists --------------------------------------------------------------

create table public.social_links (
  id uuid primary key default gen_random_uuid(),
  label text not null unique,
  href text,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table public.skill_groups (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  items text[] not null default '{}',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table public.timeline_items (
  id uuid primary key default gen_random_uuid(),
  period text not null,
  title text not null,
  description text not null,
  type text not null,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table public.certifications (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  issuer text not null default '',
  issued_at text not null default '',
  credential_url text not null default '',
  image_url text not null default '',
  -- Row level security needs this rule in the database: blank or template text is not a real certificate.
  is_complete boolean not null generated always as (
    btrim(title) <> '' and title !~ '^Certificate title'
    and btrim(issuer) <> '' and issuer <> 'Issuing organization'
    and btrim(issued_at) <> '' and issued_at <> 'Month year'
  ) stored,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  short_title text not null default '',
  summary text not null default '',
  role text not null default '',
  stack text[] not null default '{}',
  year text not null default '',
  status text not null default '',
  preview text not null default 'marketplace' check (preview in ('marketplace', 'database', 'focus')),
  image_url text not null default '',
  live_url text,
  source_url text,
  context text not null default '',
  objective text not null default '',
  responsibilities text[] not null default '{}',
  constraints text[] not null default '{}',
  approach jsonb not null default '[]' check (jsonb_typeof(approach) = 'array'),
  features text[] not null default '{}',
  decisions jsonb not null default '[]' check (jsonb_typeof(decisions) = 'array'),
  reflection text not null default '',
  outcome text not null default '',
  gallery jsonb not null default '[]' check (jsonb_typeof(gallery) = 'array'),
  published boolean not null default false,
  first_published_at timestamptz,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create function private.touch_updated_at() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- A slug that has been public stays put, so shared links keep working.
create function private.guard_project() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    new.first_published_at := old.first_published_at;
    if old.first_published_at is not null and new.slug <> old.slug then
      raise exception 'slug is locked after the project has been published' using errcode = 'check_violation';
    end if;
  else
    new.first_published_at := null;
  end if;
  if new.published and new.first_published_at is null then
    new.first_published_at := now();
  end if;
  return new;
end $$;

create trigger guard_project before insert or update on public.projects
for each row execute function private.guard_project();

create function private.hide_incomplete_certifications() returns boolean
language sql stable security definer set search_path = ''
as $$ select coalesce((select hide_incomplete_certifications from public.site_settings where id = 1), false) $$;

-- Traffic --------------------------------------------------------------------
-- Written by the server with the secret key only. Never holds an IP address, raw user agent or query string.

create table public.traffic_events (
  id uuid primary key default gen_random_uuid(),
  occurred_at timestamptz not null default now(),
  kind text not null check (kind in ('view', 'contact')),
  visitor text not null check (visitor ~ '^[0-9a-f]{64}$'),
  path text not null check (path ~ '^/' and path !~ '[?#]' and length(path) <= 200),
  source text not null check (source in ('Google', 'LinkedIn', 'GitHub', 'Langsung', 'Lainnya')),
  device text not null check (device in ('Ponsel', 'Desktop', 'Tablet')),
  channel text check (channel in ('Email', 'Salin alamat email', 'WhatsApp', 'GitHub', 'LinkedIn', 'Telegram', 'Instagram')),
  visible_ms integer check (visible_ms between 0 and 86400000),
  check ((kind = 'contact') = (channel is not null))
);
create index traffic_events_occurred_at_idx on public.traffic_events (occurred_at);
create index traffic_events_visitor_idx on public.traffic_events (visitor, occurred_at);

-- Grants and row level security ----------------------------------------------
-- Older projects grant everything on new tables by default, so start from nothing.

do $$
declare
  t text;
  editable text[] := array['site_profile', 'site_seo', 'site_settings', 'social_links', 'skill_groups', 'timeline_items', 'certifications', 'projects'];
begin
  foreach t in array editable || array['admins', 'traffic_events'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated, service_role', t);
    execute format('grant select, insert, update, delete on public.%I to service_role', t);
  end loop;
  foreach t in array editable loop
    execute format('create trigger touch_updated_at before update on public.%I for each row execute function private.touch_updated_at()', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "Admins manage" on public.%I for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))', t);
  end loop;
end $$;

grant select on public.site_profile, public.site_seo, public.social_links, public.skill_groups, public.timeline_items, public.certifications, public.projects to anon;
grant select on public.admins, public.traffic_events to authenticated;

create policy "Everyone reads" on public.site_profile for select to anon, authenticated using (true);
create policy "Everyone reads" on public.site_seo for select to anon, authenticated using (true);
create policy "Everyone reads" on public.skill_groups for select to anon, authenticated using (true);
create policy "Everyone reads" on public.timeline_items for select to anon, authenticated using (true);
create policy "Everyone reads usable links" on public.social_links for select to anon, authenticated
  using (href ~* '^https?://[^/]' and href !~ 'USERNAME');
create policy "Everyone reads published" on public.projects for select to anon, authenticated using (published);
create policy "Everyone reads visible" on public.certifications for select to anon, authenticated
  using (is_complete or not (select private.hide_incomplete_certifications()));
create policy "Users see their own admin row" on public.admins for select to authenticated using (user_id = (select auth.uid()));
create policy "Admins read traffic" on public.traffic_events for select to authenticated using ((select private.is_admin()));

revoke all on all functions in schema private from public;
grant execute on function private.is_admin(), private.hide_incomplete_certifications() to anon, authenticated;

-- Images ---------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "Admins manage media" on storage.objects for all to authenticated
  using (bucket_id = 'media' and (select private.is_admin()))
  with check (bucket_id = 'media' and (select private.is_admin()));
