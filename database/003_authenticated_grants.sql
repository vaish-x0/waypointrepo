-- Waypoint Migration 003: Explicit Least-Privilege Grants for `authenticated` Role
-- Ensures newer Supabase projects (which tighten default table grants) allow
-- signed-in users to access only the operations permitted by RLS policies, while
-- keeping `anon` completely blocked.
-- Run this AFTER database/001_init.sql and database/002_auth_security_and_approvals.sql.

begin;

grant usage on schema public to authenticated;

-- Keep anonymous role completely blocked from user tables and approval RPCs.
revoke all on table public.profiles from anon;
revoke all on table public.goals from anon;
revoke all on table public.plan_versions from anon;
revoke all on table public.recommendations from anon;
revoke all on table public.audit_logs from anon;
revoke all on table public.user_sessions from anon;
revoke execute on function public.approve_recommendation(uuid, int, text) from anon, public;
revoke execute on function public.reject_recommendation(uuid, text) from anon, public;

-- Least-privilege grants for authenticated users (still strictly gated by RLS auth.uid() = user_id).
grant select, insert, update, delete on table public.profiles to authenticated;
grant select, insert, update, delete on table public.goals to authenticated;
grant select, insert on table public.plan_versions to authenticated;
grant select, insert, update on table public.recommendations to authenticated;
grant select, insert on table public.audit_logs to authenticated;
grant select, insert, update on table public.user_sessions to authenticated;

grant execute on function public.approve_recommendation(uuid, int, text) to authenticated;
grant execute on function public.reject_recommendation(uuid, text) to authenticated;

commit;
