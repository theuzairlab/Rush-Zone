# Rush Zone

Competitive Free Fire esports platform — **NestJS API**, **Next.js admin**, and **Expo mobile** app, backed by **Supabase** and **ImageKit**.

This folder is the **production codebase** (phase 1). The old vanilla JS / Capacitor prototype has been removed from the parent tree.

| App | Path | Stack | Default URL |
|-----|------|-------|-------------|
| API | [`backend/`](./backend) | NestJS 11 + Supabase + ImageKit | `http://localhost:4000/api` |
| Admin + marketing | [`web/`](./web) | Next.js 16 + Tailwind | `http://localhost:3000` |
| Player app | [`mobile_app/`](./mobile_app) | Expo / React Native | Expo Go / simulator |

## Docs

| Doc | Purpose |
|-----|---------|
| [SETUP.md](./SETUP.md) | Fresh machine: install, env, migrate, seed, run locally |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System design, data flow, modules |
| [DEPLOY.md](./DEPLOY.md) | Phase-1 production deploy checklist |
| [PHASES.md](./PHASES.md) | What shipped in phase 1 vs what’s left for phase 2 |
| [TESTING.md](./TESTING.md) | Smoke tests and manual QA |
| [NOTES.md](./NOTES.md) | Quick credentials + short pointers |

Per-app deep dives: [`backend/ARCHITECTURE.md`](./backend/ARCHITECTURE.md), [`web/ARCHITECTURE.md`](./web/ARCHITECTURE.md), [`mobile_app/ARCHITECTURE.md`](./mobile_app/ARCHITECTURE.md).

## Quick start (local)

Prerequisites: **Node.js 20+**, npm, a free [Supabase](https://supabase.com) project, optional [ImageKit](https://imagekit.io) account.

```bash
# 1) Backend
cd backend
cp .env.example .env          # fill Supabase + ImageKit keys
npm install
npm run db:migrate
npm run db:seed
npm run start:dev             # or: npm run dev

# 2) Admin web (new terminal)
cd web
cp .env.example .env.local
npm install
npm run dev

# 3) Mobile (new terminal)
cd mobile_app
cp .env.example .env          # use LAN IP for physical devices
npm install
npm start
```

Health check: `curl http://localhost:4000/api/health`  
Expect `"supabase":"connected"` and `"imagekit":"configured"` when keys are set.

Default admin (after seed):

| Field | Value |
|-------|-------|
| Email | `admin@rushzone.com` |
| Password | `AdminPass123!` |
| Gamertag | `TASEER` |

Change this password before any public deploy.

## Repository layout

```
Prod_Level/                 ← this repo root
├── README.md
├── SETUP.md
├── ARCHITECTURE.md
├── DEPLOY.md
├── PHASES.md
├── TESTING.md
├── NOTES.md
├── backend/                Nest API + SQL migrations
├── web/                    Next.js admin + marketing
└── mobile_app/             Expo player app
```

## License / status

Internal phase-1 platform. Not open-sourced by default. See [PHASES.md](./PHASES.md) for roadmap.
