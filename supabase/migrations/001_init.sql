-- Money is stored in paise.
create table profiles (user_id uuid primary key references auth.users on delete cascade,
  age int, income bigint, expenses bigint, commitments bigint, savings bigint, buffer bigint, risk_comfort text);
create table goals (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade,
  name text not null, target bigint not null check (target > 0), saved bigint not null default 0 check (saved >= 0),
  target_date date not null, priority int not null default 1, unique (id, user_id));
create table plan_versions (id uuid primary key default gen_random_uuid(), user_id uuid not null, goal_id uuid not null,
  version int not null, details jsonb not null, reason text not null, created_at timestamptz default now(),
  unique (goal_id, version), foreign key (goal_id, user_id) references goals (id, user_id) on delete cascade);
create table recommendations (id uuid primary key default gen_random_uuid(), user_id uuid not null, goal_id uuid not null,
  details jsonb not null, status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz default now(), foreign key (goal_id, user_id) references goals (id, user_id) on delete cascade);
alter table profiles enable row level security;
create policy own_rows on profiles for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
alter table goals enable row level security;
create policy own_rows on goals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
alter table plan_versions enable row level security;
create policy own_rows on plan_versions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
alter table recommendations enable row level security;
create policy own_rows on recommendations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
