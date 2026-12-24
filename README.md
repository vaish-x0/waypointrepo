# Waypoint (working name)
Needs Node 22.6 or newer.

    npm install
    npm test
    npm run dev      # http://localhost:3000

The overview runs on sample data, so no keys are needed yet. For the database, create a Supabase
project, run `database/001_init.sql` in its SQL editor, and copy `.env.example` to `frontend/.env.local`.

## Rules for everyone (paste into your AI assistant first)
- Money is whole paise everywhere. Convert only when displaying.
- All calculations live in `finance_engine`. AI never does arithmetic.
- Shared shapes live in `backend/contracts`. Tell the team before changing them.
- Never change a plan without the user's approval.
- Work on `feat/<name>-<thing>` branches and merge by pull request.

## Next
A: login, profile and goal APIs. B: planning and AI service. C: onboarding and dashboard.
D: what-if simulator and decision inbox.

## Folders
| Folder | What goes in it | Owner |
|---|---|---|
| frontend | Screens, and thin API routes in `app/api` | C (D for simulator and inbox) |
| backend | Login, database access, shared contracts | A |
| ai_agent | Claude prompts and planning service | B |
| finance_engine | All calculations | B |
| database | SQL schema | A |
| datasets | Sample users, gold and rate files | D |
| docs, tests | Notes and tests | Everyone |
