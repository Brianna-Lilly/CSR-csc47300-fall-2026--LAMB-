create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  avatar text not null default 'sheep1.png',
  created_at timestamptz not null default now()
);

create table if not exists saved_equipment (
  user_id uuid not null references profiles (id) on delete cascade,
  equipment_key text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, equipment_key)
);

alter table reports add column if not exists user_id uuid references profiles (id) on delete set null;
alter table reports alter column email drop not null;

create index if not exists reports_user_idx on reports (user_id, created_at desc);

alter table profiles enable row level security;
alter table saved_equipment enable row level security;
