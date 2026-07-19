# Rush Zone Backend

NestJS API layer for web admin and mobile player apps. Supabase handles auth, database, and RLS.

## Stack

- **NestJS 11** — REST API at `/api/*`
- **Supabase** — PostgreSQL, Auth (JWT), Row Level Security
- **@supabase/supabase-js** — service role (admin ops) + anon (auth flows)

## Quick Start

```bash
cd backend
cp .env.example .env
# Fill in Supabase URL, anon key, service role key, JWT secret

npm install
npm run start:dev
```

API runs at **http://localhost:4000/api**

## Supabase Setup

1. Create a project at [supabase.com](https://supabase.com)
2. Run migration from `supabase/migrations/20260705000000_rush_zone_schema.sql`  
   (Supabase Dashboard → SQL Editor, or `supabase db push`)
3. Copy keys from Settings → API into `.env`
4. Create an admin user via Supabase Auth, then set role:

```sql
UPDATE users SET role = 'superadmin' WHERE gamertag = 'your_admin_tag';
```

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | — | Health + Supabase status |
| POST | `/auth/register` | — | Register player |
| POST | `/auth/login` | — | Login, returns JWT |
| GET | `/auth/me` | Bearer | Current user profile |
| GET | `/tournaments` | — | List tournaments |
| GET | `/tournaments/:id` | — | Tournament detail |
| POST | `/tournaments` | Admin | Create tournament |
| PATCH | `/tournaments/:id` | Admin | Update tournament |
| POST | `/tournaments/:id/register` | Bearer | Register for tournament |
| GET | `/wallet/balance` | Bearer | FC balance |
| GET | `/wallet/transactions` | Bearer | Transaction history |
| POST | `/wallet/transfer` | Bearer | P2P FC transfer |
| GET | `/posts` | — | Community feed |
| POST | `/posts` | Bearer | Create post |
| GET | `/admin/overview` | Admin | Dashboard stats |
| GET | `/admin/users` | Admin | User list |
| GET | `/admin/transactions/pending` | Admin | Pending deposits |

## Client Connection

**Web** — set in `web/.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

**Mobile** — set in `mobile_app/.env`:
```
EXPO_PUBLIC_API_URL=http://localhost:4000/api
```
Use your machine IP instead of `localhost` when testing on a physical device.

## Architecture

```
mobile_app ──┐
             ├──► NestJS API (port 4000) ──► Supabase (Auth + Postgres + RLS)
web ─────────┘
```

Clients never talk to Supabase directly in production — all requests go through NestJS for validation, business logic, and consistent response shapes.

## Testing

```bash
# Health check
curl http://localhost:4000/api/health

# Register
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"player@test.com","password":"test123","gamertag":"PHANTOM"}'

# Login
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"player@test.com","password":"test123"}'

# Tournaments (public)
curl http://localhost:4000/api/tournaments
```
