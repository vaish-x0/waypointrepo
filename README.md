# Waypoint (working name)
Needs Node 22.6 or newer.

    npm install
    npm test
    npm run dev      # http://localhost:3000

The overview runs on sample data, so no keys are needed yet. For the database, create a Supabase
project, run `supabase/migrations/001_init.sql` in its SQL editor, and copy `.env.example` to `.env.local`.

## Rules for everyone (paste into your AI assistant first)
- Money is whole paise everywhere. Convert only when displaying.
- All calculations live in `src/lib/finance`. AI never does arithmetic.
- Shared shapes live in `src/lib/contracts`. Tell the team before changing them.
- Never change a plan without the user's approval.
- Work on `feat/<name>-<thing>` branches and merge by pull request.

## Next
A: login, profile and goal APIs. B: planning and AI service. C: onboarding and dashboard.
D: what-if simulator and decision inbox.
