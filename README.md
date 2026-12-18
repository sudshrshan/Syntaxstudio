# Syntax Studio — Next.js + Node.js (Express) + PostgreSQL

```
frontend/   Next.js 14 (App Router) — public site (/) and admin portal (/admin)
backend/    Express 5 REST API — JWT auth, validation, PostgreSQL via `pg`
docker-compose.yml   db + api + web
```

## Run everything with Docker (easiest)
```
docker compose up --build
```
- Website: http://localhost:3000   · Admin: http://localhost:3000/admin/login
- API: http://localhost:4000/health
- First login: `admin` / `ChangeMe@123` (from `backend/.env.docker`) → change it in **Admin → Settings**.
Tables are created automatically on first start.

## Run locally without Docker
1. PostgreSQL running; create DB, then `cd backend && cp .env.example .env` (edit DATABASE_URL, JWT_SECRET) → `npm install && npm run dev`
2. `cd frontend && cp .env.example .env.local && npm install && npm run dev`

## Features → where they live
| Feature | API (backend/src/routes) | UI |
|---|---|---|
| Jobs posted by admin appear in Careers | `admin.js /jobs`, `public.js /site` | /admin/jobs, `/#careers` |
| Tech updates + view counting | `/updates`, `public /updates/:id/view` | /admin/updates, `/#updates` |
| Applications | `public POST /applications`, `admin /applications` | /admin/applications |
| Website order / contact messages | `public POST /messages`, `admin /messages` | /admin/messages |
| Invoices (auto INV-001…, PDF download) | `admin /invoices` | /admin/invoices |
| Settings (login, contact, socials, bank/PAN) | `admin /settings` | /admin/settings |
| Dashboard charts | `admin /stats` | /admin |

## Production checklist
- Set a long random `JWT_SECRET`, strong `ADMIN_PASS`, and a managed Postgres (e.g. AWS RDS) in `DATABASE_URL`.
- Set `FRONTEND_URL` to your real site origin (CORS) and `NEXT_PUBLIC_API_URL` (build arg) to your public API URL.
- Put both behind HTTPS (e.g. Nginx/ALB + Let's Encrypt). Back up the `pgdata` volume.
- The admin JWT is kept in the browser's localStorage for simplicity; for higher security move it to an httpOnly cookie on the same parent domain.
- Public forms are rate-limited; login is limited to 10 attempts / 15 min / IP.
- The PDF invoice is rendered in the browser (html2canvas + jsPDF).
