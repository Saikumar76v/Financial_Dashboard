# Finance Dashboard — Full Stack (Assignment)

Node.js **Express** API with **MongoDB** (Mongoose), plus a **React** (Vite) dashboard UI. Built for a finance data processing and role-based access control scenario.

## Features (maps to assignment)

| Area | Implementation |
|------|----------------|
| **Users & roles** | `viewer`, `analyst`, `admin`; `active` / `inactive`; admin CRUD via `/api/users` |
| **Financial records** | Amount, type (`income` / `expense`), category, date, notes; soft delete |
| **Dashboard summaries** | Totals, net balance, category breakdown, recent activity, monthly/weekly aggregation |
| **Access control** | JWT auth + role middleware; rules documented below |
| **Validation** | `express-validator` on inputs; 400 with `details` where applicable |
| **Persistence** | MongoDB |

### Role capabilities (assumption)

- **Viewer**: `GET /api/dashboard/summary` only (dashboard + recent activity in summary). Cannot list or mutate raw records.
- **Analyst**: Dashboard + `GET /api/records` (list/detail, filters, pagination). Cannot create/update/delete records.
- **Admin**: Full record CRUD (including soft delete), user management, everything analysts/viewers can do.

Public registration creates **viewer** accounts only. Admins promote roles via the Users screen or API.

## Prerequisites

- Node.js 18+ (20.x works; the client uses **Vite 5** so it runs on typical Node 20 installs without requiring 20.19+)
- MongoDB running locally or a connection string

## Setup

### 1. Backend

```bash
cd server
cp .env.example .env
# Edit .env: MONGODB_URI, JWT_SECRET (long random string)
npm install
npm run seed    # optional: demo users + sample transactions
npm run dev     # or npm start
```

API default: `http://localhost:5000`

### 2. Frontend

```bash
cd client
npm install
npm run dev
```

App default: `http://localhost:5173` (proxies `/api` to port 5000 — see `client/vite.config.js`).

For a deployed API, set `VITE_API_URL` in `client/.env` to the API origin (no trailing slash).

### Demo logins (after `npm run seed`)

| Email | Password | Role |
|-------|----------|------|
| admin@demo.local | demo12345 | admin |
| analyst@demo.local | demo12345 | analyst |
| viewer@demo.local | demo12345 | viewer |

## API overview

| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| POST | `/api/auth/register` | Public | Register (viewer) |
| POST | `/api/auth/login` | Public | Login → JWT |
| GET | `/api/auth/me` | Auth | Current user |
| GET | `/api/dashboard/summary` | All active | `?from=&to=` optional ISO dates |
| GET | `/api/records` | Analyst, Admin | Query: `type`, `category`, `from`, `to`, `search`, `page`, `limit` |
| GET | `/api/records/:id` | Analyst, Admin | Single record |
| POST | `/api/records` | Admin | Create |
| PATCH | `/api/records/:id` | Admin | Update |
| DELETE | `/api/records/:id` | Admin | Soft delete |
| GET | `/api/users` | Admin | List users |
| POST | `/api/users` | Admin | Create user (any role) |
| PATCH | `/api/users/:id` | Admin | Update role, status, password, name |

Send `Authorization: Bearer <token>` for protected routes.

## Tradeoffs & assumptions

- **Soft delete** for records (`deletedAt`) so history is recoverable in DB; not exposed as “restore” in UI.
- **Weekly/monthly trends** use MongoDB `$week` / calendar fields — timezone is server default; good enough for a demo.
- **Currency** in the UI is formatted as INR for display only; amounts are plain numbers in the API.
- **Security**: JWT in `localStorage` is acceptable for a local demo; production would use httpOnly cookies, HTTPS, rate limits, etc.

## Project layout

```
Finance_Project/
  server/src/     # Express app, models, routes, services
  client/src/     # React SPA
  README.md
```

The older `app/models/financial_record.py` file is unrelated to this stack and can be ignored or removed.

## License

Submitted as assignment work.
