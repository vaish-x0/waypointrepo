-- Waypoint Migration 002: Auth, Profile Metadata, Approval Workflow, Live Sessions & Audit Trail
-- Additive migration built on top of database/001_init.sql.
-- Money is stored as whole paise (bigint). Convert to rupees only at display time.
-- Run this AFTER database/001_init.sql in the Supabase SQL Editor.

begin;

-- ---------------------------------------------------------------------------
-- 1. Shared updated_at trigger helper
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 2. Extend profiles (backward-compatible nullable/defaulted columns)
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column if not exists full_name text check (full_name is null or char_length(trim(full_name)) between 1 and 120),
  add column if not exists preferred_language text not null default 'en' check (char_length(preferred_language) between 2 and 16),
  add column if not exists commitments_treatment text not null default 'separate_from_expenses'
    check (commitments_treatment in ('included_in_expenses', 'separate_from_expenses')),
  add column if not exists monthly_buffer_contribution bigint not null default 0
    check (monthly_buffer_contribution >= 0),
  add column if not exists onboarding_completed boolean not null default false,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

-- Add non-negative money constraints safely (idempotent check via constraint name)
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_age_check') then
    alter table public.profiles add constraint profiles_age_check check (age is null or (age between 18 and 100));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'profiles_income_check') then
    alter table public.profiles add constraint profiles_income_check check (income is null or income >= 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'profiles_expenses_check') then
    alter table public.profiles add constraint profiles_expenses_check check (expenses is null or expenses >= 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'profiles_commitments_check') then
    alter table public.profiles add constraint profiles_commitments_check check (commitments is null or commitments >= 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'profiles_savings_check') then
    alter table public.profiles add constraint profiles_savings_check check (savings is null or savings >= 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'profiles_buffer_check') then
    alter table public.profiles add constraint profiles_buffer_check check (buffer is null or buffer >= 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'profiles_risk_comfort_check') then
    alter table public.profiles add constraint profiles_risk_comfort_check check (risk_comfort is null or risk_comfort in ('low', 'medium', 'high'));
  end if;
end $$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 3. Extend goals
-- ---------------------------------------------------------------------------
alter table public.goals
  add column if not exists category text not null default 'general'
    check (char_length(category) between 1 and 40),
  add column if not exists status text not null default 'active'
    check (status in ('active', 'achieved', 'paused', 'archived')),
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'goals_priority_check') then
    alter table public.goals add constraint goals_priority_check check (priority >= 1);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'goals_name_len_check') then
    alter table public.goals add constraint goals_name_len_check check (char_length(trim(name)) between 1 and 80);
  end if;
end $$;

drop trigger if exists trg_goals_updated_at on public.goals;
create trigger trg_goals_updated_at
  before update on public.goals
  for each row execute function public.set_updated_at();

create index if not exists idx_goals_user_priority on public.goals (user_id, priority, created_at);
create index if not exists idx_goals_user_status on public.goals (user_id, status);

-- ---------------------------------------------------------------------------
-- 4. Strengthen plan_versions (append-only immutable history)
-- ---------------------------------------------------------------------------
alter table public.plan_versions
  add column if not exists source_recommendation_id uuid null references public.recommendations (id) on delete set null;

create index if not exists idx_plan_versions_goal_version on public.plan_versions (goal_id, version desc);
create index if not exists idx_plan_versions_user_created on public.plan_versions (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 5. Extend recommendations for explicit user approval / rejection tracking
-- ---------------------------------------------------------------------------
alter table public.recommendations
  add column if not exists approved_option_index int null check (approved_option_index is null or approved_option_index in (0, 1)),
  add column if not exists decision_reason text null check (decision_reason is null or char_length(decision_reason) <= 500),
  add column if not exists decided_at timestamptz null,
  add column if not exists updated_at timestamptz not null default now();

drop trigger if exists trg_recommendations_updated_at on public.recommendations;
create trigger trg_recommendations_updated_at
  before update on public.recommendations
  for each row execute function public.set_updated_at();

create index if not exists idx_recommendations_user_status on public.recommendations (user_id, status, created_at desc);
create index if not exists idx_recommendations_goal on public.recommendations (goal_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 6. Audit logs (consent, approval, rejection, profile & goal changes)
-- ---------------------------------------------------------------------------
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  action text not null check (char_length(action) between 1 and 80),
  entity_type text not null check (entity_type in ('profile', 'goal', 'plan_version', 'recommendation', 'session')),
  entity_id uuid null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_user_created on public.audit_logs (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 7. Optional durable session revocation ledger (authoritative fallback)
-- ---------------------------------------------------------------------------
create table if not exists public.user_sessions (
  session_id text primary key,
  user_id uuid not null references auth.users on delete cascade,
  tenant_id text not null default 'waypoint',
  expires_at timestamptz not null,
  revoked_at timestamptz null,
  created_at timestamptz not null default now()
);

create index if not exists idx_user_sessions_user on public.user_sessions (user_id, revoked_at);

-- ---------------------------------------------------------------------------
-- 8. Explicit Row Level Security policies (least-privilege per user)
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.goals enable row level security;
alter table public.plan_versions enable row level security;
alter table public.recommendations enable row level security;
alter table public.audit_logs enable row level security;
alter table public.user_sessions enable row level security;

-- Replace broad `for all` policies from 001_init.sql with explicit action policies
drop policy if exists own_rows on public.profiles;
drop policy if exists profiles_select_own on public.profiles;
drop policy if exists profiles_insert_own on public.profiles;
drop policy if exists profiles_update_own on public.profiles;
drop policy if exists profiles_delete_own on public.profiles;
create policy profiles_select_own on public.profiles for select using (auth.uid() = user_id);
create policy profiles_insert_own on public.profiles for insert with check (auth.uid() = user_id);
create policy profiles_update_own on public.profiles for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy profiles_delete_own on public.profiles for delete using (auth.uid() = user_id);

drop policy if exists own_rows on public.goals;
drop policy if exists goals_select_own on public.goals;
drop policy if exists goals_insert_own on public.goals;
drop policy if exists goals_update_own on public.goals;
drop policy if exists goals_delete_own on public.goals;
create policy goals_select_own on public.goals for select using (auth.uid() = user_id);
create policy goals_insert_own on public.goals for insert with check (auth.uid() = user_id);
create policy goals_update_own on public.goals for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy goals_delete_own on public.goals for delete using (auth.uid() = user_id);

-- plan_versions is append-only: allow SELECT and INSERT for own rows; deny UPDATE/DELETE.
drop policy if exists own_rows on public.plan_versions;
drop policy if exists plan_versions_select_own on public.plan_versions;
drop policy if exists plan_versions_insert_own on public.plan_versions;
create policy plan_versions_select_own on public.plan_versions for select using (auth.uid() = user_id);
create policy plan_versions_insert_own on public.plan_versions for insert with check (auth.uid() = user_id);

drop policy if exists own_rows on public.recommendations;
drop policy if exists recommendations_select_own on public.recommendations;
drop policy if exists recommendations_insert_own on public.recommendations;
drop policy if exists recommendations_update_own on public.recommendations;
create policy recommendations_select_own on public.recommendations for select using (auth.uid() = user_id);
create policy recommendations_insert_own on public.recommendations for insert with check (auth.uid() = user_id and status = 'pending');
create policy recommendations_update_own on public.recommendations for update using (auth.uid() = user_id and status = 'pending') with check (auth.uid() = user_id);

-- audit_logs is append-only per user
drop policy if exists audit_logs_select_own on public.audit_logs;
drop policy if exists audit_logs_insert_own on public.audit_logs;
create policy audit_logs_select_own on public.audit_logs for select using (auth.uid() = user_id);
create policy audit_logs_insert_own on public.audit_logs for insert with check (auth.uid() = user_id);

-- user_sessions scoped strictly to authenticated user
drop policy if exists user_sessions_select_own on public.user_sessions;
drop policy if exists user_sessions_insert_own on public.user_sessions;
drop policy if exists user_sessions_update_own on public.user_sessions;
create policy user_sessions_select_own on public.user_sessions for select using (auth.uid() = user_id);
create policy user_sessions_insert_own on public.user_sessions for insert with check (auth.uid() = user_id);
create policy user_sessions_update_own on public.user_sessions for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- 9. Atomic RPC: Approve a pending recommendation -> append plan_version + audit
--    Runs as SECURITY INVOKER so RLS and auth.uid() are always enforced.
-- ---------------------------------------------------------------------------
create or replace function public.approve_recommendation(
  p_recommendation_id uuid,
  p_option_index int default 0,
  p_reason text default 'Approved by user'
)
returns jsonb
language plpgsql
security invoker
as $$
declare
  v_uid uuid := auth.uid();
  v_rec public.recommendations%rowtype;
  v_next_version int;
  v_option jsonb;
  v_plan_version public.plan_versions%rowtype;
begin
  if v_uid is null then
    raise exception 'UNAUTHORIZED' using errcode = '28000';
  end if;

  if p_option_index not in (0, 1) then
    raise exception 'INVALID_OPTION_INDEX' using errcode = '22023';
  end if;

  select * into v_rec
  from public.recommendations
  where id = p_recommendation_id and user_id = v_uid
  for update;

  if not found then
    raise exception 'NOT_FOUND' using errcode = 'P0002';
  end if;

  if v_rec.status <> 'pending' then
    raise exception 'ALREADY_DECIDED' using errcode = '23505';
  end if;

  if jsonb_typeof(v_rec.details -> 'options') = 'array' then
    v_option := v_rec.details -> 'options' -> p_option_index;
    if v_option is null or jsonb_typeof(v_option) = 'null' then
      raise exception 'OPTION_NOT_AVAILABLE' using errcode = '22023';
    end if;
  else
    v_option := v_rec.details;
  end if;

  -- Serialize version numbering per goal
  perform 1 from public.goals where id = v_rec.goal_id and user_id = v_uid for update;

  select coalesce(max(version), 0) + 1 into v_next_version
  from public.plan_versions
  where goal_id = v_rec.goal_id and user_id = v_uid;

  update public.recommendations
  set status = 'approved',
      approved_option_index = p_option_index,
      decision_reason = left(coalesce(nullif(trim(p_reason), ''), 'Approved by user'), 500),
      decided_at = now()
  where id = v_rec.id and user_id = v_uid
  returning * into v_rec;

  insert into public.plan_versions (user_id, goal_id, version, details, reason, source_recommendation_id)
  values (
    v_uid,
    v_rec.goal_id,
    v_next_version,
    jsonb_build_object(
      'approvedOptionIndex', p_option_index,
      'selectedOption', v_option,
      'recommendationDetails', v_rec.details,
      'approvedAt', v_rec.decided_at
    ),
    left(coalesce(nullif(trim(p_reason), ''), 'Approved recommendation'), 500),
    v_rec.id
  )
  returning * into v_plan_version;

  insert into public.audit_logs (user_id, action, entity_type, entity_id, metadata)
  values (
    v_uid,
    'recommendation.approved',
    'recommendation',
    v_rec.id,
    jsonb_build_object(
      'goalId', v_rec.goal_id,
      'optionIndex', p_option_index,
      'planVersionId', v_plan_version.id,
      'version', v_plan_version.version
    )
  );

  return jsonb_build_object(
    'recommendation', to_jsonb(v_rec),
    'planVersion', to_jsonb(v_plan_version)
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- 10. Atomic RPC: Reject a pending recommendation -> never alters plan_versions
-- ---------------------------------------------------------------------------
create or replace function public.reject_recommendation(
  p_recommendation_id uuid,
  p_reason text default 'Rejected by user'
)
returns jsonb
language plpgsql
security invoker
as $$
declare
  v_uid uuid := auth.uid();
  v_rec public.recommendations%rowtype;
begin
  if v_uid is null then
    raise exception 'UNAUTHORIZED' using errcode = '28000';
  end if;

  select * into v_rec
  from public.recommendations
  where id = p_recommendation_id and user_id = v_uid
  for update;

  if not found then
    raise exception 'NOT_FOUND' using errcode = 'P0002';
  end if;

  if v_rec.status <> 'pending' then
    raise exception 'ALREADY_DECIDED' using errcode = '23505';
  end if;

  update public.recommendations
  set status = 'rejected',
      decision_reason = left(coalesce(nullif(trim(p_reason), ''), 'Rejected by user'), 500),
      decided_at = now()
  where id = v_rec.id and user_id = v_uid
  returning * into v_rec;

  insert into public.audit_logs (user_id, action, entity_type, entity_id, metadata)
  values (
    v_uid,
    'recommendation.rejected',
    'recommendation',
    v_rec.id,
    jsonb_build_object('goalId', v_rec.goal_id, 'reason', v_rec.decision_reason)
  );

  return jsonb_build_object('recommendation', to_jsonb(v_rec));
end;
$$;

grant execute on function public.approve_recommendation(uuid, int, text) to authenticated;
grant execute on function public.reject_recommendation(uuid, text) to authenticated;

commit;
