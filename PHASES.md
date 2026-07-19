# Phases — done vs remaining

## Phase 1 (shipped) — closed beta / internal ops

Production foundation: real auth, shared API, admin ops, player loops, support, media, and deploy docs.

### Platform

- [x] NestJS API with Supabase Auth + Postgres
- [x] SQL migrations + admin seed script
- [x] Health endpoint (`supabase` + `imagekit` status)
- [x] CORS configurable via env; API binds `0.0.0.0` for LAN/devices
- [x] Exception handling for Supabase network timeouts
- [x] ImageKit uploads (server-side, folder `rush-zone`)

### Auth & users

- [x] Register / login / `GET /auth/me` (includes email for admin UI)
- [x] Roles: player, admin, support, superadmin
- [x] Account status: warn / mute / suspend / ban + login block
- [x] Admin users list with email; penalize + warn post APIs

### Wallet & financials

- [x] FC balance, deposit (pending), withdraw hold
- [x] Admin approve/reject deposits + notifications
- [x] Financial ledger tabs (pending / verified / rejected / all)
- [x] Tournament entry fee deduction on register

### Tournaments & compete

- [x] CRUD tournaments (admin)
- [x] Player register + `isRegistered` / JOINED UX
- [x] Admin roster from live `tournament_registrations` (no mock data)
- [x] Start / finalize status updates via API

### Community & clans

- [x] Posts create / like / comment / delete
- [x] Official announcements (+ optional ImageKit image)
- [x] Follow official accounts
- [x] Clans create / join / edit / detail

### Support & realtime

- [x] Player support chat
- [x] Admin Review modal with reply / resolve / close
- [x] Live updates on admin (poll + Supabase realtime)
- [x] Notifications (bell + mobile)

### Admin shell

- [x] Session validation via `/auth/me`
- [x] Header user dropdown (name / email / role) + logout
- [x] Settings page (profile, health, ImageKit test)
- [x] Overview, users, financials, support, announcements, tournaments

### Mobile UX

- [x] Safe areas, toasts, pull-to-refresh patterns
- [x] Tabs wired to API (not prototype mocks for core flows)

### Docs & repo

- [x] README, SETUP, ARCHITECTURE, DEPLOY, TESTING, PHASES
- [x] Old prototype removed; this folder is the product repo

---

## Phase 2 (remaining)

Work that is **intentionally deferred** after phase 1.

### Payments & compliance

- [ ] Payment gateway / automated deposit verification (webhooks)
- [ ] Stronger withdrawal review workflows & audit exports
- [ ] Chargeback / dispute tooling beyond support chat

### Admin & match ops

- [ ] Kick player from tournament + automatic FC refund
- [ ] Inject / sponsor roster management (persisted)
- [ ] Deeper live lobby moderation (chat tools, match lock UX)
- [ ] Clan wars / ranked seasons beyond basic clans

### Auth & security hardening

- [ ] Refresh-token rotation & hardened session storage
- [ ] Production rate limiting / WAF
- [ ] Stricter RLS audits and penetration testing
- [ ] Forced password reset on first admin login (ops)

### Product polish

- [ ] Richer profile history (FC / MMR charts) without hardcoded rows
- [ ] Marketing site content & SEO beyond placeholder
- [ ] Push notifications (Expo) for deposits / support / match start
- [ ] Multi-language / region packs if needed

### Ops

- [ ] CI/CD (build + `test:api` on PR, deploy staging → prod)
- [ ] Monitoring / alerts (API 5xx, Supabase outages, queue disk)
- [ ] Staging environment parity
- [ ] Load / chaos testing for tournament spikes
- [ ] Backups & restore drills documented for Supabase

### Optional phase 2+

- [ ] Web player client (not only admin)
- [ ] Custom realtime server if Supabase limits are hit
- [ ] Analytics warehouse / admin BI

---

## How to use this doc

- **Phase 1 done** → follow [SETUP.md](./SETUP.md) and [DEPLOY.md](./DEPLOY.md).
- **Planning next sprint** → pick items from Phase 2 above; update checkboxes as they land.
