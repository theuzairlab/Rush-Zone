# Setup guide — new machine

Follow this end-to-end to run Rush Zone locally. Target OS: macOS or Linux (Windows works with Node + WSL recommended for mobile).

## 1. Prerequisites

Install:

- [Node.js 20 LTS](https://nodejs.org/) (or newer) and npm
- Git
- For mobile: [Expo Go](https://expo.dev/go) on a phone, or Xcode / Android Studio for simulators
- Accounts (free tiers are fine for phase 1):
  - [Supabase](https://supabase.com) project
  - [ImageKit](https://imagekit.io) (media uploads)

Optional: `ipconfig getifaddr en0` (macOS) to get your LAN IP for physical-device testing.

## 2. Clone this repo

```bash
git clone <your-new-remote-url> rush-zone
cd rush-zone
# If this folder is named Prod_Level, stay here — this IS the repo root.
```

## 3. Supabase project

1. Create a project in the Supabase dashboard.
2. **Settings → API** — copy:
   - Project URL → `SUPABASE_URL`
   - `anon` `public` key → `SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (secret)
   - JWT Secret → `SUPABASE_JWT_SECRET`
3. **Connect → Session pooler** — copy URI → `DIRECT_URL` (used by migrations).
4. **Authentication → Providers → Email** — for local/dev, disable **Confirm email** so seed/login works immediately.
5. (Recommended) Enable Realtime for tables used by chat: `support_messages`, `match_messages`, `notifications`, `matches` (migrations already include RLS policies).

## 4. ImageKit

1. ImageKit dashboard → **Developer options**.
2. Copy public key, private key, and **URL endpoint** (`https://ik.imagekit.io/<id>`).
3. Folder used by the API: `rush-zone` (`IMAGEKIT_FOLDER`).

Private key → **backend `.env` only**. Never put it in `web` or `mobile_app`.

## 5. Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env`:

```env
PORT=4000
CORS_ORIGINS=*

SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
SUPABASE_JWT_SECRET=...
DIRECT_URL=postgresql://postgres.xxxx:...@aws-0-....pooler.supabase.com:5432/postgres

ADMIN_EMAIL=admin@rushzone.com
ADMIN_PASSWORD=AdminPass123!
ADMIN_GAMERTAG=TASEER
ADMIN_UID=99999999

IMAGEKIT_PUBLIC_KEY=public_...
IMAGEKIT_PRIVATE_KEY=private_...
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your_id
IMAGEKIT_FOLDER=rush-zone
```

Then:

```bash
npm install
npm run db:migrate    # applies SQL migrations
npm run db:seed       # creates admin auth user + profile
npm run start:dev     # http://0.0.0.0:4000/api
```

Verify:

```bash
curl http://localhost:4000/api/health
# {"status":"ok","supabase":"connected","imagekit":"configured",...}
```

Smoke tests (API must be running):

```bash
npm run test:api
npm run test:realtime   # optional
```

### Migrate without the script

Paste each file in `backend/supabase/migrations/` into **Supabase → SQL Editor → Run**, in filename order.

## 6. Web admin

```bash
cd ../web
cp .env.example .env.local
```

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

```bash
npm install
npm run dev
```

Open `http://localhost:3000/admin/login` → `admin@rushzone.com` / `AdminPass123!`.

## 7. Mobile app

```bash
cd ../mobile_app
cp .env.example .env
```

- **iOS Simulator / Android Emulator:** `EXPO_PUBLIC_API_URL=http://localhost:4000/api` (Android emulator often needs `http://10.0.2.2:4000/api`).
- **Physical phone (Expo Go):** use your computer’s LAN IP, e.g. `http://192.168.1.20:4000/api`. Phone and PC must be on the same Wi‑Fi. Backend already listens on `0.0.0.0`.

```bash
npm install
npm start
```

Scan the QR code with Expo Go, or press `i` / `a` for simulators.

If the app times out talking to the API, fix the IP in `.env` and restart Expo (`r` in the terminal).

## 8. Common issues

| Symptom | Fix |
|---------|-----|
| `supabase: not_configured` | Fill `SUPABASE_*` in backend `.env` and restart Nest |
| `supabase: unreachable` / timeouts | Network/VPN; retry; check project status |
| Mobile “API timeout” | Wrong LAN IP; firewall blocking 4000; backend not running |
| Login fails after seed | Email confirmation still on in Supabase Auth |
| ImageKit upload fails | Wrong keys or `IMAGEKIT_URL_ENDPOINT`; check Settings → Developer options |
| CORS errors from web | Set `CORS_ORIGINS` to include `http://localhost:3000` (or `*` in local only) |

## 9. Next steps

- Local QA: [TESTING.md](./TESTING.md)
- Ship phase 1: [DEPLOY.md](./DEPLOY.md)
- Roadmap: [PHASES.md](./PHASES.md)
