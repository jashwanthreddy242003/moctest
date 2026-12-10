# MockTest Platform

## Stack

- Frontend: React, JavaScript, Vite, and Tailwind CSS
- Backend: Python, Django, and Django REST Framework
- Database: MySQL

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

For production, build the frontend with `npm run build` and run the Django application using a production WSGI server.
Set `DJANGO_DEBUG=false`, a private `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS`, and
an explicit `CORS_ALLOWED_ORIGINS` allowlist for the deployed frontend. Production startup
rejects missing secrets/allowlists and localhost or wildcard CORS origins. HTTPS should be
terminated at the production proxy; session and CSRF cookies are marked secure when debug
is disabled.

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
for backend checks. The MySQL schema is maintained in `schema.sql`; use the admin
database initialization action to apply its safe additive upgrades.
