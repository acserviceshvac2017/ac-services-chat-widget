create table if not exists app_secrets (
  name text primary key,
  value text not null,
  created_at timestamptz not null default now()
);

create table if not exists leads (
  id uuid primary key,
  created_at timestamptz not null default now(),
  name text not null,
  phone text not null,
  city text not null,
  service_type text not null,
  message text not null,
  status text not null default 'New',
  is_example boolean not null default false
);

create index if not exists leads_created_at_idx on leads (created_at desc);
create index if not exists leads_status_idx on leads (status);

insert into leads (id, name, phone, city, service_type, message, status, is_example)
values
  (
    '11111111-1111-4111-8111-111111111111',
    'Example: Sarah P.',
    '6065550142',
    'Pikeville',
    'No Heat / No AC',
    'EXAMPLE LEAD — Furnace stopped overnight. House is cold and we need someone today.',
    'New',
    true
  ),
  (
    '22222222-2222-4222-8222-222222222222',
    'Example: Mike R.',
    '6065550198',
    'Prestonsburg',
    'Generac Generator',
    'EXAMPLE LEAD — Interested in a standby generator quote after the last outage.',
    'Contacted',
    true
  )
on conflict (id) do nothing;
