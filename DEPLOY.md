# Deploy guide — phase 1

Phase 1 is a **closed beta / internal ops** deploy: API + admin web + Expo build pointing at production URLs. Automated payments and full CI/CD are **phase 2**.

## Pre-flight

- [ ] Supabase project is on a paid or stable free tier you control
- [ ] All migrations applied (including account status / realtime as needed)
- [ ] Admin password changed from the default seed
- [ ] ImageKit keys rotated if they were ever shared in chat or committed
- [ ] `CORS_ORIGINS` is **not** `*` in production
- [ ] HTTPS everywhere (API, web, mobile API URL)

## 1. Backend (Nest)

Suggested hosts: Railway, Render, Fly.io, a VPS (Docker or Node), or AWS/GCP.

1. Set environment variables from `backend/.env.example` (production values).
2. Critical production settings:

```env
PORT=4000
CORS_ORIGINS=https://admin.yourdomain.com,https://yourdomain.com

SUPABASE_URL=...
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
SUPABASE_JWT_SECRET=...
DIRECT_URL=...   # only needed for migrate jobs; not required at runtime if DB already migrated

IMAGEKIT_PUBLIC_KEY=...
IMAGEKIT_PRIVATE_KEY=...
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/<id>
IMAGEKIT_FOLDER=rush-zone
```

3. Build & run:

```bash
cd backend
npm ci
npm run build
npm run start:prod
# listens on 0.0.0.0 — health: GET /api/health
```

4. Point a domain, e.g. `https://api.yourdomain.com` → the Nest process (reverse proxy TLS).

5. Smoke:

```bash
curl https://api.yourdomain.com/api/health
# supabase: connected, imagekit: configured
```

Run migrations once against prod (from CI or a secure laptop):

```bash
DIRECT_URL=... npm run db:migrate
# seed only if you need a fresh admin — do not re-seed casually
```

## 2. Web (Next.js admin)

Suggested hosts: Vercel, Netlify, or Node `next start` behind nginx.

```bash
cd web
# .env / host env:
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api

npm ci
npm run build
npm run start   # or platform auto-deploy
```

- Marketing: `https://yourdomain.com`
- Admin: `https://yourdomain.com/admin/login` (or `admin.yourdomain.com` if you split)

Ensure the admin origin is listed in backend `CORS_ORIGINS`.

## 3. Mobile (Expo)

1. Set EAS / build env:

```env
EXPO_PUBLIC_API_URL=https://api.yourdomain.com/api
```

2. Build with [EAS Build](https://docs.expo.dev/build/introduction/) or local `eas build`.

3. Distribute TestFlight / Play internal testing for closed beta.

Physical devices cannot use `localhost` — always use the public HTTPS API URL in production builds.

## 4. Post-deploy checklist

- [ ] Admin login works; Settings → health shows green
- [ ] Create tournament → appears on mobile Compete
- [ ] Player deposit → admin Financials pending → approve → balance updates
- [ ] Support chat: mobile message appears in admin Review without refresh
- [ ] Announcement with image → ImageKit URL in community feed
- [ ] Suspended user cannot log in

## 5. Security baseline (phase 1)

- Rotate all secrets after first production cutover
- Restrict Supabase dashboard access
- Do not expose `service_role` or ImageKit private key to clients
- Prefer IP allowlists / VPN for admin if facing the public internet early
- Keep Rate limiting / WAF for phase 2 if traffic grows

## 6. Rollback

- Keep previous Nest `dist` or container image tagged
- Supabase migrations are forward-only — plan schema changes carefully
- Feature flags are not built yet; prefer reverting deploy artifacts

## Phase 2 deploy work (not required yet)

See [PHASES.md](./PHASES.md): payment webhooks, CI/CD, monitoring/alerts, refresh-token hardening, kick/refund roster APIs.
