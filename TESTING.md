# Rush Zone — Full System Testing Guide

Test web, mobile, and backend together after Supabase is configured.

---

## Step 1 — Backend setup

### 1a. Fill in `.env`

In `backend/.env` you need **two** connection strings:

| Variable | Where to get it |
|----------|-----------------|
| `SUPABASE_URL` | Dashboard → Settings → API → Project URL |
| `SUPABASE_ANON_KEY` | Dashboard → Settings → API → anon public |
| `SUPABASE_SERVICE_ROLE_KEY` | Dashboard → Settings → API → service_role (secret) |
| `SUPABASE_JWT_SECRET` | Dashboard → Settings → API → JWT Secret |
| `DATABASE_URL` | Dashboard → **Connect** → URI (Session pooler) |

`SUPABASE_URL` must match your project, e.g. `https://vzkpswjeuqoeqacyrbyi.supabase.co` — not the placeholder.

### 1b. Run database migration

```bash
cd backend
npm run db:migrate
```

Or paste `supabase/migrations/20260705000000_rush_zone_schema.sql` into **Supabase Dashboard → SQL Editor → Run**.

### 1c. Disable email confirmation (dev only)

Supabase Dashboard → **Authentication → Providers → Email** → turn off **Confirm email**.

### 1d. Start backend

```bash
npm run start:dev
```

Verify health:
```bash
curl http://localhost:4000/api/health
# expect: "supabase":"connected"
```

### 1e. Run automated tests

With backend running on port **4000** (only one instance — duplicate `start:dev` causes stale server errors):

```bash
npm run test:api        # 28 endpoint smoke tests
npm run test:realtime   # Supabase WebSocket connectivity
npm run test:all        # build + both test suites
```

Mobile + web compile checks:

```bash
cd ../mobile_app && npx tsc --noEmit
cd ../web && npm run build
```

---

## Step 2 — Create test accounts

### Player (mobile app)

Register via API or mobile login screen:
- Email: `player@test.com`
- Password: `TestPass123!`
- Gamertag: `PHANTOM`

### Admin (web dashboard)

```bash
cd backend
npm run db:seed
```

Default credentials (override in `.env`):
- Email: `admin@rushzone.com`
- Password: `AdminPass123!`
- Gamertag: `TASEER`

Then login at `http://localhost:3000/admin/login`

---

## Step 3 — Start all three apps

Open **3 terminals**:

```bash
# Terminal 1 — Backend (port 4000)
cd backend && npm run start:dev

# Terminal 2 — Web (port 3000)
cd web && npm run dev

# Terminal 3 — Mobile (Expo)
cd mobile_app && npm start
```

Client env files (already created):
- `web/.env.local` → `NEXT_PUBLIC_API_URL=http://localhost:4000/api`
- `mobile_app/.env` → `EXPO_PUBLIC_API_URL=http://localhost:4000/api`

**Physical device:** replace `localhost` with your Mac's LAN IP (e.g. `192.168.1.5`).

---

## Step 4 — Test each app

### Backend (API)

| Test | Command / Action | Expected |
|------|------------------|----------|
| Health | `curl localhost:4000/api/health` | `supabase: connected` |
| Tournaments | `curl localhost:4000/api/tournaments` | JSON array (3 seed tournaments) |
| Register | `npm run test:api` | All ✅ |
| Login | POST `/api/auth/login` | Returns `accessToken` + user |

### Mobile app

| Test | Steps | Expected |
|------|-------|----------|
| Login | Open app → Login → enter email/password | Lands on Home tab |
| Tournaments | Home / Compete tabs | Shows tournaments from API (not only mock) |
| Wallet | Wallet tab after login | Shows FC balance from API |
| Profile | Profile tab | Shows gamertag from registered account |

### Web admin

| Test | Steps | Expected |
|------|-------|----------|
| Admin login | `/admin/login` → admin email + password | Redirects to `/admin/overview` |
| Overview | Dashboard loads | Shows live stats from API |
| Tournaments | `/admin/tournaments` | Lists DB tournaments |

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `supabase: not_configured` | Fix `SUPABASE_URL` and keys in `.env`, restart backend |
| `Could not find table 'tournaments'` | Run `npm run db:migrate` or SQL migration in dashboard |
| `Email address is invalid` | Use a real-format email (`user@gmail.com`) |
| `Invalid login credentials` | Register first, or disable email confirmation |
| Mobile can't reach API | Use LAN IP instead of `localhost` in `mobile_app/.env` |
| Expo Go incompatible on phone | Project uses SDK 57; store Expo Go is older. See mobile section below |

### Mobile — Expo Go "incompatible" error

This project uses **Expo SDK 57**. The Expo Go app from Play Store / App Store may still be on SDK 54–56, so it will reject the project even if you installed the "latest" version.

**Workarounds (pick one):**

1. **Install SDK 57 Expo Go directly** (Android phone):
   - Open https://expo.dev/go on your phone
   - Select **SDK 57** → **Android** → Install APK (not Play Store)

2. **Test in browser** (fastest):
   ```bash
   cd mobile_app && npx expo start --web
   ```

3. **Android emulator** on your Mac:
   ```bash
   cd mobile_app && npx expo start --android
   ```

4. **iOS physical device**: use `eas go` (see https://expo.dev/changelog/sdk-57)

5. **Production path**: migrate to a development build (`expo-dev-client`) — recommended by Expo for real projects.
| CORS error on web | Add your web URL to `CORS_ORIGINS` in backend `.env` |
| API returns 500 / health shows `supabase: error` | Kill stale process on port 4000 (`lsof -i :4000`) and restart backend once |
| `EADDRINUSE :::4000` | Only run one backend instance; kill the old one before `start:dev` |

---

## Architecture flow

```
Mobile App  ──►  NestJS API (:4000)  ──►  Supabase (Auth + Postgres)
Web Admin   ──►       ▲
                      │
              JWT in Authorization header
```

All data flows through the backend. Clients never connect to Supabase directly for reads/writes.

### Realtime (Supabase WebSocket)

Live updates use **Supabase Realtime** — not polling. Clients fetch config from `GET /realtime/config`, then subscribe via `@supabase/supabase-js`:

| Feature | Table | Subscription |
|---------|-------|--------------|
| Match chat | `match_messages` | `INSERT` filtered by `match_id` |
| Notifications | `notifications` | `INSERT` filtered by `target_user_id` |
| Open challenges | `matches` | `INSERT` / `UPDATE` (public) |
| Support chat | `support_messages` | `INSERT` filtered by `ticket_id` |
| Admin live lobbies | `matches` + `match_messages` | same as above |

Auth-required channels use the user's JWT (`realtime.setAuth(token)`). Public tables (matches list) use the anon key.

Verify WebSocket connectivity:

```bash
cd backend && npm run test:realtime
```

---

## What is wired to the API

| Surface | Connected endpoints |
|---------|-------------------|
| **Mobile** | auth, profile, tournaments, wallet, posts, clans, 1v1 challenges, match chat, support, notifications |
| **Web admin** | overview, users (list + FC grant/deduct), financials, moderation, tournaments (CRUD status), support tickets, announcements, live lobbies |

Mock data remains as **fallback** when the API is unreachable or returns empty results.
