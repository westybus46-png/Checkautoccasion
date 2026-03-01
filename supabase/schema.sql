-- CheckAutOccasion schema
create extension if not exists "uuid-ossp";

create table if not exists reports (
  vehicle_key text primary key,
  report_json jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists favorites (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null,
  vehicle_key text not null,
  created_at timestamptz not null default now()
);

create index if not exists favorites_user_idx on favorites(user_id, created_at desc);

create table if not exists usage_quota (
  user_or_device_key text primary key,
  window_start timestamptz not null,
  used_count int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists entitlements (
  user_id uuid primary key,
  premium_active boolean not null default false,
  premium_until timestamptz null,
  pack_credits int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists comments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null,
  vehicle_key text not null,
  km int not null,
  issue_type text not null,
  cost int null,
  body text not null check (char_length(body) <= 400),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, vehicle_key)
);

create index if not exists comments_vehicle_idx on comments(vehicle_key, updated_at desc);

create table if not exists comment_reports (
  id uuid primary key default uuid_generate_v4(),
  comment_id uuid not null references comments(id) on delete cascade,
  reporter_user_id uuid not null,
  reason text not null,
  created_at timestamptz not null default now()
);

create table if not exists account_delete_requests (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null,
  created_at timestamptz not null default now()
);
