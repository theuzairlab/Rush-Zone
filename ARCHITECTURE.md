# Architecture — Rush Zone (Prod_Level)

## Overview

Rush Zone is a three-app system with **one API** and **one database**:

```
┌─────────────────┐     ┌─────────────────┐
│  Expo mobile    │     │  Next.js web    │
│  (players)      │     │  (admin + mkt)  │
└────────┬────────┘     └────────┬────────┘
         │  HTTPS / JWT          │
         └──────────┬────────────┘
                    ▼
           ┌────────────────┐
           │  NestJS API    │  :4000/api
           │  validation,   │
           │  wallet, admin │
           └───────┬────────┘
                   │
       ┌───────────┼───────────┐
       ▼           ▼           ▼
  Supabase     Supabase     ImageKit
  Auth/JWT     Postgres     (media)
               + Realtime
```

Clients talk to Nest for business logic. Supabase Realtime is used for live chat/notifications (with polling fallback on admin). ImageKit uploads go **only through the API** so the private key never reaches browsers or the mobile app.

## Apps

### Backend (`backend/`)

- NestJS modules: `auth`, `users`, `tournaments`, `wallet`, `posts`, `matches`, `clans`, `support`, `notifications`, `admin`, `realtime`, `uploads`, `health`
- Guards: `SupabaseAuthGuard`, `AdminGuard` (`superadmin` | `admin` | `support`)
- SQL migrations under `backend/supabase/migrations/`
- Seeds: `npm run db:seed` → superadmin user

### Web (`web/`)

- Next.js App Router
- Marketing at `/`
- Admin at `/admin/*` (overview, tournaments, users, financials, support, announcements, settings)
- Session: JWT in storage; shell validates via `GET /auth/me`

### Mobile (`mobile_app/`)

- Expo Router tabs: Home, Compete, Clans, Community, Wallet, Profile
- Extra routes: login, tournament detail, challenge, live match, support chat, clans CRUD, etc.
- `EXPO_PUBLIC_API_URL` must be reachable from the device (LAN IP in dev)

## Auth & roles

1. User registers/logs in via Nest → Supabase Auth.
2. Nest loads `users` row (role, FC balance, `account_status`).
3. Suspended/banned users are blocked at login.
4. Admin routes require elevated role.

## Money (FC)

- Deposits create **pending** transactions; admins approve/reject in Financial Ledger.
- Withdrawals hold FC; tournament entry deducts FC on register.
- Phase 1: **manual TID verification** (no payment gateway webhooks yet).

## Realtime

- Tables published for Realtime (support messages, matches, notifications, etc.).
- Admin support Review modal: Supabase `INSERT` subscription **+ 2.5s poll**.
- Mobile support chat updates immediately via the same channels.

## Media

- `POST /api/uploads` (admin) → ImageKit folder `/rush-zone`
- Announcements can attach `mediaUrl` on posts
- Configure `IMAGEKIT_*` in backend `.env` only

## Environment boundaries

| Secret | Where it lives |
|--------|----------------|
| Supabase service role | Backend only |
| ImageKit private key | Backend only |
| Supabase anon key | Backend (+ optional web realtime config) |
| API JWT (user access token) | Web/mobile client storage |

Never commit `.env` files. Use `.env.example` templates.

## Related

- Historical stack proposal: [`docs/STACK_AND_ARCHITECTURE_PROPOSAL.md`](./docs/STACK_AND_ARCHITECTURE_PROPOSAL.md)
- Per-app notes in each package’s `ARCHITECTURE.md`
