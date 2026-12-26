-- Recording visits and reading them back as one report. Every day and hour here is in Asia/Jakarta.

alter table public.traffic_events
  add column seen_at timestamptz not null default now(),
  add column pings smallint not null default 0;
create index traffic_events_seen_at_idx on public.traffic_events (seen_at);

-- Stores one view or contact click, unless this visitor has already sent too many.
create function public.record_visit(p_id uuid, p_kind text, p_visitor text, p_path text, p_source text, p_device text, p_channel text)
returns void language sql security invoker set search_path = ''
as $$
  insert into public.traffic_events (id, kind, visitor, path, source, device, channel)
  select p_id, p_kind, p_visitor, p_path, p_source, p_device, p_channel
  from (
    select count(*) as today, count(*) filter (where occurred_at > now() - interval '1 minute') as last_minute
    from public.traffic_events
    where visitor = p_visitor and occurred_at > now() - interval '1 day'
  ) as sent
  where sent.today < 300 and sent.last_minute < 30
  on conflict (id) do nothing
$$;

-- Updates how long a page has been on screen. A tab left open counts for 30 minutes at most.
create function public.record_time(p_id uuid, p_visible_ms integer)
returns void language sql security invoker set search_path = ''
as $$
  update public.traffic_events
  set visible_ms = greatest(coalesce(visible_ms, 0), least(p_visible_ms, 1800000)), seen_at = now(), pings = pings + 1
  where id = p_id and kind = 'view' and pings < 50 and occurred_at > now() - interval '1 day'
$$;

-- Everything the admin shows for the last p_days days, today included. Row level security still applies:
-- anyone who is not an admin gets a report full of zeros.
-- The visitor hash changes every day, so counting distinct hashes adds up each day's unique visitors.
create function public.traffic_report(p_days integer)
returns jsonb language sql stable security invoker set search_path = ''
as $$
with settings as (
  select days, case when days > 31 then 7 else 1 end as step, today, today - days + 1 as first_day
  from (select least(greatest(p_days, 1), 366) as days, (now() at time zone 'Asia/Jakarta')::date as today) as input
),
events as materialized (
  select e.*, e.occurred_at at time zone 'Asia/Jakarta' as local_time,
    (e.occurred_at at time zone 'Asia/Jakarta')::date - s.first_day as day_index
  from public.traffic_events e cross join settings s
  where e.occurred_at >= ((s.first_day - s.days)::timestamp at time zone 'Asia/Jakarta')
),
current_events as (select * from events where day_index >= 0),
totals as (
  select day_index >= 0 as is_current, jsonb_build_object(
    'visitors', count(distinct visitor),
    'views', count(*) filter (where kind = 'view'),
    'readers', count(distinct visitor) filter (where kind = 'view' and path like '/projects/%'),
    'aboutVisitors', count(distinct visitor) filter (where kind = 'view' and path = '/about'),
    'contacts', count(*) filter (where kind = 'contact'),
    'contactVisitors', count(distinct visitor) filter (where kind = 'contact')
  ) as numbers
  from events group by 1
),
buckets as (
  select s.first_day + i * s.step as starts, s.first_day + i * s.step + s.step - 1 as ends,
    count(distinct e.visitor) as visitors, count(e.id) filter (where e.kind = 'view') as views, count(e.id) filter (where e.kind = 'contact') as contacts
  from settings s
  cross join lateral generate_series(0, (s.days + s.step - 1) / s.step - 1) as i
  left join current_events e on e.day_index / s.step = i
  group by 1, 2
),
-- Where a visitor came from is decided by their first page that day; later reloads look like direct visits.
visitors as (select distinct on (visitor) visitor, source, device from current_events order by visitor, occurred_at, id),
marked as (
  select *, coalesce(occurred_at - lag(occurred_at) over (partition by visitor order by occurred_at, id) > interval '30 minutes', true) as is_start
  from current_events
),
numbered as (select *, count(*) filter (where is_start) over (partition by visitor order by occurred_at, id) as visit from marked),
latest as (
  select min(occurred_at) as started, (array_agg(source order by occurred_at, id))[1] as source, (array_agg(device order by occurred_at, id))[1] as device,
    jsonb_agg(jsonb_build_object('path', path, 'channel', channel) order by occurred_at, id) as steps
  from numbered group by visitor, visit order by started desc limit 5
)
select jsonb_build_object(
  'current', (select numbers from totals where is_current),
  'previous', (select numbers from totals where not is_current),
  'active', (select count(distinct visitor) from public.traffic_events where seen_at > now() - interval '5 minutes'),
  'buckets', (select jsonb_agg(jsonb_build_object('starts', starts, 'ends', ends, 'visitors', visitors, 'views', views, 'contacts', contacts) order by starts) from buckets),
  'hours', (select coalesce(jsonb_agg(h), '[]') from (
    select extract(isodow from local_time)::int as day, floor(extract(hour from local_time) / 6)::int as slot, count(*) as views from current_events where kind = 'view' group by 1, 2
  ) as h),
  'sources', (select coalesce(jsonb_object_agg(source, n), '{}') from (select source, count(*) as n from visitors group by 1) as x),
  'devices', (select coalesce(jsonb_object_agg(device, n), '{}') from (select device, count(*) as n from visitors group by 1) as x),
  'channels', (select coalesce(jsonb_object_agg(channel, n), '{}') from (select channel, count(*) as n from current_events where kind = 'contact' group by 1) as x),
  'pages', (select coalesce(jsonb_object_agg(path, page), '{}') from (
    select path, jsonb_build_object('views', count(*), 'seconds', round(avg(visible_ms) / 1000)) as page from current_events where kind = 'view' group by 1
  ) as x),
  'latest', (select coalesce(jsonb_agg(l order by l.started desc), '[]') from latest as l)
)
$$;

-- Supabase lets everyone call new functions by default.
revoke all on function public.record_visit(uuid, text, text, text, text, text, text), public.record_time(uuid, integer), public.traffic_report(integer) from public, anon, authenticated;
grant execute on function public.record_visit(uuid, text, text, text, text, text, text), public.record_time(uuid, integer) to service_role;
grant execute on function public.traffic_report(integer) to authenticated;
