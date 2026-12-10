# MockTest Platform

## Stack

- Frontend: React, JavaScript, Vite, and Tailwind CSS
- Backend: Python, Django, and Django REST Framework
- Database: MySQL for local development; MySQL or PostgreSQL in production

## Setup

1. Install Node dependencies with `npm install`.
2. Create and activate a Python virtual environment, then install backend dependencies:
   `python -m venv .venv` and `pip install -r requirements.txt`.
3. Copy `.env.example` to `.env`. Replace the Django key with a fresh value from
   `python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"`
   and set the MySQL credentials.
4. Ensure the MySQL server is running. The app expects the `mocktest_platform` database.
5. Start the frontend with `npm run dev`.
6. In another terminal, start Django with `npm run dev:backend`.

The frontend is served at `http://localhost:5173`; Vite proxies `/api` requests to Django at `http://localhost:8000`.
The admin database panel's initialization action creates missing tables from `schema.sql`
and applies additive compatibility changes. It does not drop existing tables or records.

To set up Django's built-in admin site, run `python backend/manage.py migrate` once, then
`python backend/manage.py createsuperuser`. Sign in at `http://localhost:8000/admin/`
with that Django superuser. This account is separate from the React app's admin login.

Students can register from the React login page. The platform uses Django-managed
session cookies, CSRF protection for state-changing requests, and server-side scoring
for submitted tests. Student attempt history is scoped to the signed-in account.
React administrator access requires an existing administrator account in the platform's
`users` table; registering through the student form never grants administrator access.

## Free demo deployment

The repository includes a Render blueprint for Django and PostgreSQL, plus a Cloudflare Pages
Function that proxies `/api/*` to Render. The proxy keeps the browser API and session cookies
same-origin; configure `API_ORIGIN` in Cloudflare Pages to the Render service URL
(for example, `https://mocktest-platform-api.onrender.com`).

1. Push the deployment changes to the GitHub `main` branch.
2. In Render, create a new Blueprint from the repository and apply `render.yaml`.
   It creates a free web service and PostgreSQL database, runs Django migrations and
   initializes the platform schema and bundled demo questions on startup.
   To enable the React administrator panel, set `PLATFORM_ADMIN_EMAIL`,
   `PLATFORM_ADMIN_PASSWORD` (at least 12 characters), and optionally
   `PLATFORM_ADMIN_NAME` in the Render service environment. Enter these values
   directly in Render, never in GitHub or this repository. When configured, startup
   creates or updates that platform admin account.
3. In Cloudflare Pages, create a Pages project from the same repository, use the root
   directory, the `npm run build` build command, and `dist` as the output directory.
4. Add `API_ORIGIN` to the Cloudflare Pages environment variables for both production
   and preview builds, using the Render service URL. Then redeploy the Pages project.

The blueprint sets `DJANGO_SECRET_KEY` using Render's generated secret. Do not put
production secrets in GitHub or this repository. Render's free web services sleep after
inactivity, and its free PostgreSQL database is temporary (currently 30 days); use this
only as a demo, not for durable exam records. Free-tier limits can change.

For other production hosts, set `DJANGO_DEBUG=false`, a private `DJANGO_SECRET_KEY`,
`DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, and either `DATABASE_URL` for PostgreSQL
or the `MYSQL_*` variables. Production startup rejects missing secrets/allowlists and
localhost or wildcard CORS origins. HTTPS is required; session and CSRF cookies are marked
secure when debug is disabled.

## Student API

All student state-changing requests use the authenticated Django session and CSRF token.
The frontend never submits scoring fields; the backend reads official answer keys and marks
from MySQL.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a student account |
| POST | `/api/auth/login` | Start a session |
| POST | `/api/auth/logout` | End the session |
| GET | `/api/auth/me` | Retrieve the signed-in profile |
| GET | `/api/exams`, `/api/subjects` | Browse exam and subject metadata |
| GET | `/api/questions` | Load questions without answer keys for students |
| GET, POST | `/api/attempt-drafts` | Find or start a server-timed attempt |
| GET, PUT, DELETE | `/api/attempt-drafts/{id}` | Restore, autosave, or discard a draft |
| POST | `/api/attempts` | Submit an attempt ID and responses for server-side scoring |
| GET | `/api/attempts` | Retrieve the signed-in student's attempt history |
| GET | `/api/attempts/{id}` | Retrieve a single owner-scoped result |
| GET | `/api/previous-papers` | Browse available previous-paper metadata |
| GET | `/api/analytics/subjects` | Retrieve persisted subject-wise performance for the signed-in student |

Attempt submission is idempotent per started draft. The database uniquely constrains the
draft-to-result relationship, and draft creation, scoring, response writes, and draft
consumption run transactionally. Correct answers and explanations are returned only with
authenticated, owner-scoped result responses (administrators may view reports).

## Validation

Run `npm run build` for the frontend and `python backend/manage.py check`,
`python backend/manage.py makemigrations --check --dry-run`,
`python backend/manage.py migrate --check`, and `python backend/manage.py test api.tests`
for backend checks. The MySQL schema is maintained in `schema.sql`; PostgreSQL uses
`schema_postgres.sql` and the `initialize_platform_database` management command.
