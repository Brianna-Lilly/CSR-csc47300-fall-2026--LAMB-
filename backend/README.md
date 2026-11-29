# Backend

FastAPI server for the site. It reads and writes to Supabase and sends JSON back to the React app.

## First time setup

1. In Supabase, open the SQL Editor and run `supabase/schema.sql`, then `supabase/profiles.sql`.
2. Make a `.env` file in the project root with `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (both are in Supabase under Project Settings → API). Never commit this file.
3. Install everything:

```
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

On Windows, use `python` instead of `python3` and `venv\Scripts\activate` to activate.

## Running it

```
cd backend
source venv/bin/activate
uvicorn main:app --reload
```

Runs on http://localhost:8000. You can try every route at http://localhost:8000/docs.

## Routes

- `GET /api/status`: working status and crowding for every elevator and escalator
- `POST /api/reports`: send a report (must be logged in)
- `POST /api/auth/signup`, `/api/auth/login`, `/api/auth/refresh`: accounts
- `GET /api/me`, `PATCH /api/me`: your own profile and picture
- `GET /api/me/reports`: your recent reports
- `POST /api/me/saved`, `DELETE /api/me/saved/{key}`: My Route
- `GET /api/users/{username}`: anyone's public profile

## How it works

- **Status changes:** A status update needs two matching reports from different users, both sent within two hours of each other. One report alone can't change an elevator's or escalator's status, which keeps mistaken or false reports from changing it.
- **Status expiration:** If a status isn't reconfirmed within 24 hours, the equipment goes back to "In Service."
- **Crowding:** The crowding level is the one most users reported in the last 30 minutes. If there's a tie, the most recent report wins. With no recent reports, the level shows as Low Traffic.
