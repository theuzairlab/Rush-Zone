# Rush Zone — Stack & Architecture Proposal

**Document Version:** 1.0  
**Date:** June 25, 2026  
**Prepared for:** Rush Zone - Architechture  
**Purpose:** Define the recommended technology stack and architecture for taking Rush Zone from prototype to a production-ready, multi-user platform.

---

## Executive Summary

Rush Zone is a competitive esports platform for Free Fire players. The current codebase delivers a **strong visual prototype** — the UI design, user flows, and product vision are valuable and worth keeping.

However, the **underlying engineering architecture is not suitable for production**. The app was largely built with AI-assisted development, which produced polished screens but inconsistent structure, no real backend integration, and three separate frontends that do not share code or data reliably.

**This document recommends a clean rebuild of the technical foundation** while **preserving and converting the existing UI** into a proper, maintainable stack:


| Layer          | Current (Prototype)                             | Recommended (Production)                            |
| -------------- | ----------------------------------------------- | --------------------------------------------------- |
| **Mobile App** | Vanilla JavaScript + Capacitor (WebView)        | **React Native + Expo**                             |
| **Web**        | Vite + React (admin only) + unused landing page | **Next.js** (marketing, admin, optional web player) |
| **Backend**    | Mock data + localStorage + local WebSocket      | **NestJS (Node.js) + Supabase**                     |


This gives **one backend** that serves both mobile and web, **one database** as the source of truth, and **shared contracts** so the platform scales with users, features, and team size.

---



## 1. Current State — What Exists Today



### 1.1 What Was Built Well

The current prototype successfully demonstrates the **product experience**:

- Premium mobile-first UI with dark/light themes
- 18 player-facing screens (home, tournaments, clans, wallet, 1v1 challenges, community, chat, profiles)
- Admin dashboard for tournament management, users, financials, support
- Thoughtful Supabase database schema (tables, RLS policies, atomic wallet RPCs) — **designed but not connected**
- Clear domain concepts: FC wallet, rank tiers, tournaments, clans, official admin accounts

**The UI and UX are assets.** They should not be discarded. They should be **reimplemented in React/Next.js and React Native** using the same design tokens, layouts, and flows.

### 1.2 What Was Built Poorly

The **engineering foundation** has serious gaps:


| Area               | Current Reality                                                           |
| ------------------ | ------------------------------------------------------------------------- |
| **Player app**     | Vanilla JavaScript — HTML strings in `.js` files, no component framework  |
| **Admin**          | Separate React app (Vite) — different patterns from player app            |
| **Landing page**   | Default Vite template — not built                                         |
| **Data**           | `mock.js` + `localStorage` — no shared server state                       |
| **Auth**           | Fake login flags (`localStorage.setItem('spark_logged_in', 'true')`)      |
| **Admin auth**     | Hardcoded password (`admin123`)                                           |
| **Real-time sync** | Local WebSocket on `localhost:8080` — only works on one developer machine |
| **Supabase**       | Installed as dependency, **never used in application code**               |
| **Type safety**    | No TypeScript — no contracts between frontend and backend                 |
| **Tests**          | None — only a basic Playwright smoke script                               |
| **CI/CD**          | None                                                                      |
| **Documentation**  | None at repo root                                                         |




### 1.3 Codebase Structure Problems

Even if we "wire up Supabase" to the current code, these problems remain:

1. **Three different frontend paradigms** — vanilla JS, React admin, empty landing — no shared components, types, or logic.
2. **Business logic mixed into UI** — wallet rules, tournament registration, and state updates live inside page render functions.
3. **No single source of truth** — each user's browser holds its own copy of data; admin changes do not reach real users on the internet.
4. **Security model is client-side** — balances and login state can be changed in browser DevTools.
5. **Capacitor is a WebView wrapper** — not a true native mobile app; limits performance, push notifications, and long-term maintainability.
6. **AI-generated inconsistency** — naming drift (`Rush Zone` vs `Spark ES`), duplicate database migrations, dead code, and no architectural standards.

**Verdict:** The prototype is excellent for **demos and design validation**. It is **not** a foundation to scale on.

---



## 2. What Happens If We Stay on the Current Stack

If the client continues building on the existing codebase (even with Supabase "connected"), the following issues **will** surface:

### 2.1 Immediate Problems (Launch Blockers)

- **No real multi-user support** — users on different devices see different data
- **No secure authentication** — anyone can bypass login
- **Wallet/FC economy is unsafe** — balances are not server-enforced; real money or in-app currency cannot be trusted
- **Admin actions don't reach users** — tournament kicks, refunds, and announcements only work in local dev with the sync server running
- **Cannot deploy to App Store / Play Store** with confidence — WebView app with client-side security will fail review expectations for financial features



### 2.2 Medium-Term Problems (3–6 Months)

- **Development slows down** — every new feature requires changes in multiple disconnected codebases
- **Bugs multiply** — no shared types means admin and app drift apart silently
- **Cannot hire effectively** — vanilla JS string templates are not industry standard; React/Next.js/RN developers cannot work efficiently on the player app
- **AI generates worse code over time** — without architecture rules, each AI session adds inconsistent patterns
- **Technical debt compounds** — "just connect Supabase" becomes a patch on top of patches



### 2.3 Long-Term Problems (6–12+ Months)

- **Rewrite becomes mandatory anyway** — at higher cost and with live users to migrate
- **Security incident risk** — wallet manipulation, unauthorized admin access, data leaks
- **Cannot scale users** — localStorage and mock sync do not support thousands of concurrent players
- **Feature ceiling** — real-time matchmaking, payment gateways, dispute resolution, and anti-cheat require server-side architecture the current stack cannot support
- **Investor/stakeholder confidence** — "built on prototype tech" is a red flag for funding or partnerships



### 2.4 The "Just Connect Supabase" Trap

Connecting Supabase to the current vanilla app is **not a fix**. It is a **temporary patch** that:

- Leaves three frontends unconsolidated
- Keeps business logic in UI files
- Does not solve mobile-native requirements
- Does not provide a proper API layer for admin privileged operations
- Does not establish patterns for AI or human developers to follow

**Recommendation:** Do not invest further engineering time extending the current architecture. **Migrate to the new stack** and treat the current repo as a **UI/UX reference**.

---



## 3. Recommended Target Architecture



### 3.1 High-Level Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENTS                                  │
├──────────────────────┬──────────────────────┬───────────────────┤
│  React Native/Expo   │      Next.js         │    Next.js        │
│  (Mobile App)        │  (Marketing/Landing) │  (Admin Portal)   │
│  iOS + Android       │  SEO, public pages   │  Internal ops     │
└──────────┬───────────┴──────────┬───────────┴─────────┬─────────┘
           │                      │                     │
           └──────────────────────┼─────────────────────┘
                                  │
                    ┌─────────────▼─────────────┐
                    │   NestJS API (Node.js)     │
                    │   Single Backend Layer     │
                    ├────────────────────────────┤
                    │ • REST + WebSocket APIs    │
                    │ • Auth validation          │
                    │ • Admin privileged ops     │
                    │ • Payment webhooks         │
                    │ • Tournament state machine │
                    │ • Rate limiting & audit    │
                    └─────────────┬─────────────┘
                                  │
                    ┌─────────────▼─────────────┐
                    │   Supabase               │
                    ├────────────────────────────┤
                    │ • PostgreSQL (database)  │
                    │ • Auth (identity)          │
                    │ • Row Level Security       │
                    │ • Storage (media)          │
                    │ • Realtime (simple events) │
                    └───────────────────────────┘
```



### 3.2 Core Principle: One Backend, Many Clients

- **Mobile app** and **web** never talk to the database directly for sensitive operations.
- **NestJS** is the single API layer both clients use.
- **Supabase** is the data and auth infrastructure NestJS orchestrates.
- **Shared TypeScript contracts** ensure app, web, and backend agree on every payload.

This is **not a hybrid mess** — it is a standard, proven pattern used by production platforms.

---



## 4. Why Each Technology Was Selected



### 4.1 React Native + Expo — Mobile App

**What it replaces:** Vanilla JavaScript player app + Capacitor WebView wrapper.


| Benefit                   | Explanation                                                                            |
| ------------------------- | -------------------------------------------------------------------------------------- |
| **True native mobile**    | Real iOS/Android app, not a website in a box                                           |
| **Industry standard**     | Largest pool of mobile developers; AI tools work better with React patterns            |
| **Shared logic with web** | TypeScript packages for API client, validation, domain rules                           |
| **Push notifications**    | Essential for tournament alerts, match invites, support replies                        |
| **App Store ready**       | Meets platform expectations for performance and security                               |
| **UI reuse path**         | Existing CSS design tokens and layouts convert to React Native StyleSheet / NativeWind |


**Why not keep Capacitor?**  
Capacitor wraps the current web app. That web app is vanilla JS with no component model. You would still need to rewrite the player app in React *before* Capacitor becomes viable — at which point React Native is the better destination for a mobile-first esports product.

---



### 4.2 Next.js — Web

**What it replaces:** Vite + React admin dashboard, empty Vite landing page, and any future web player needs.


| Benefit                   | Explanation                                                                   |
| ------------------------- | ----------------------------------------------------------------------------- |
| **SEO for marketing**     | Landing pages, tournament listings, and blog content rank on Google           |
| **Server-side security**  | Admin routes protected by middleware; secrets never exposed to browser        |
| **React ecosystem**       | Same paradigm as React Native — easier team and AI consistency                |
| **Modern React standard** | React team's recommended full-stack framework for web applications            |
| **Admin portal**          | Current admin dashboard migrates naturally; same components, better structure |


**Scope split (recommended):**

- `apps/marketing` — public landing, download links, legal pages
- `apps/admin` — tournament ops, moderation, financials, support (migrate from current admin-dashboard)

---



### 4.3 NestJS + Supabase — Backend

**What it replaces:** `mock.js`, `localStorage`, `sync-server.js`, and direct client-side data manipulation.

#### NestJS (Node.js API)


| Benefit                     | Explanation                                                                                    |
| --------------------------- | ---------------------------------------------------------------------------------------------- |
| **Structured architecture** | Modules, controllers, services, guards — clear patterns for humans and AI                      |
| **WebSocket support**       | Live tournament lobbies, match updates, admin broadcasts (replaces local sync server properly) |
| **Security boundary**       | Admin actions, refunds, bans, and payments run server-side with audit logs                     |
| **Testable**                | Unit and integration tests for wallet transfers, tournament rules                              |
| **Scalable**                | Horizontal scaling behind load balancer; background jobs for async work                        |




#### Supabase (Infrastructure)


| Benefit                | Explanation                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------------- |
| **PostgreSQL**         | Reliable, proven database for users, tournaments, transactions                              |
| **Auth**               | Email, Google OAuth — one identity system for app and web                                   |
| **Row Level Security** | Users can only access their own data at the database level                                  |
| **Existing schema**    | Current migrations (users, tournaments, wallet RPCs, followers) are a useful starting point |
| **Storage**            | Profile images, dispute evidence, announcement media                                        |
| **Realtime**           | Simple pub/sub for notifications; complex logic stays in NestJS                             |




#### Why NestJS *and* Supabase (not one or the other)?


| Responsibility                              | Owner                                 |
| ------------------------------------------- | ------------------------------------- |
| User login/session                          | Supabase Auth                         |
| Data storage                                | Supabase PostgreSQL                   |
| User-scoped reads/writes                    | Supabase client (via NestJS) with RLS |
| Admin privileged operations                 | NestJS only (service role)            |
| WebSocket tournament sync                   | NestJS                                |
| Payment webhooks                            | NestJS                                |
| Business rules (entry fees, refunds, kicks) | NestJS services                       |
| Audit logging                               | NestJS                                |


Supabase is **not** the entire backend. NestJS is the **brain**. Supabase is the **memory and identity**. Together they form one maintainable backend — not two competing systems.

---



## 5. Preserving the Current UI

The client directive is clear: **keep the UI, rebuild the engine.**

### 5.1 What We Keep

- Visual design system (colors, typography, spacing, card styles)
- Screen layouts and user flows (all 18 player screens + admin pages)
- Domain concepts (FC wallet, rank tiers, tournament structure, clan model)
- Supabase schema as a starting point (with cleanup of duplicate migrations)



### 5.2 What We Rebuild


| Current                         | New Implementation                                                      |
| ------------------------------- | ----------------------------------------------------------------------- |
| `src/style.css` (4500+ lines)   | Shared design tokens → NativeWind (mobile) + CSS modules/Tailwind (web) |
| `src/pages/*.js` (HTML strings) | React Native screens (mobile) + React components (web admin)            |
| `src/components/*.js`           | Reusable React / RN components                                          |
| `src/data/mock.js`              | NestJS API + Supabase queries                                           |
| `admin-dashboard/src/`          | `apps/admin` in Next.js monorepo                                        |
| `sync-server.js`                | NestJS WebSocket gateway                                                |




### 5.3 Reference-Only Repo

The current `rush-zone` repository becomes a **design reference**, not the codebase we ship. Developers (and AI) use it to match pixels and flows — not to copy-paste logic.

---



## 6. Monorepo Structure

```
rush-zone-platform/
├── apps/
│   ├── mobile/                 # Expo / React Native — player app
│   ├── marketing/              # Next.js — public website
│   ├── admin/                  # Next.js — admin portal
│   └── api/                    # NestJS — backend API + WebSockets
├── packages/
│   ├── contracts/              # Shared TypeScript types + Zod validation
│   ├── api-client/             # Typed HTTP client used by mobile + web
│   ├── design-tokens/          # Colors, spacing, fonts (from current CSS)
│   └── eslint-config/          # Shared lint rules
├── supabase/
│   ├── migrations/             # Cleaned database schema
│   └── seed/                   # Dev seed data
└── docs/                       # Architecture, API specs, AI dev guidelines
```

**Why monorepo?**  
One repository, one version of truth for types and API contracts. When the backend changes a tournament payload, mobile and web break at compile time — not in production.

---



## 7. Comparison Summary


| Criteria                | Current Stack                 | Proposed Stack                      |
| ----------------------- | ----------------------------- | ----------------------------------- |
| Multi-user support      | ❌ No                          | ✅ Yes                               |
| Secure auth             | ❌ Fake                        | ✅ Supabase Auth + NestJS guards     |
| Wallet/FC safety        | ❌ Client-side                 | ✅ Server-enforced + DB transactions |
| Mobile quality          | ⚠️ WebView                    | ✅ Native (Expo)                     |
| Web SEO                 | ❌ None                        | ✅ Next.js                           |
| Code sharing            | ❌ None                        | ✅ Shared packages                   |
| Team scalability        | ❌ Poor                        | ✅ Industry-standard patterns        |
| AI-assisted development | ⚠️ Produces inconsistent code | ✅ Clear module boundaries for AI    |
| Admin → user sync       | ❌ localhost only              | ✅ Production WebSocket/API          |
| Testing                 | ❌ None                        | ✅ NestJS + Jest; E2E per app        |
| Long-term maintenance   | ❌ High cost                   | ✅ Predictable                       |


---



## 8. Migration Phases (Recommended)



### Phase 1 — Foundation

- Set up monorepo (Turborepo)
- Clean and finalize Supabase migrations
- Scaffold NestJS API with auth module
- Extract design tokens from current CSS
- Define shared `packages/contracts`



### Phase 2 — Backend Core

- User registration/login (Supabase Auth + NestJS)
- Wallet module (deposit, withdraw, transfer — server-enforced)
- Tournament CRUD and registration APIs
- WebSocket gateway for live events (replace sync-server)
- Admin auth with roles (superadmin, support, player)



### Phase 3 — Mobile App

- Expo app scaffold
- Convert player screens from prototype (home → profile → wallet → compete → clans → community)
- Connect to NestJS API
- Push notification setup



### Phase 4 — Web 

- Next.js marketing site
- Migrate admin dashboard to Next.js
- Admin connects to same NestJS API



### Phase 5 — Production Hardening

- Security audit (RLS, rate limits, input validation)
- CI/CD pipelines
- Monitoring and error tracking
- Load testing on wallet and tournament endpoints

---

## 9. Final Statement

Rush Zone has a **strong product vision and polished UI prototype**. That is a real asset.

The **engineering foundation must be replaced** — not patched — to deliver a platform that supports real users, real money (FC), real tournaments, and real growth.

The proposed stack — **React Native/Expo, Next.js, NestJS, Supabase** — is industry-standard, maintainable, and AI-friendly when used with proper structure. It gives one backend, one database, and multiple clients that stay in sync.

This is the path from **demo** to **product**.

---

*For questions or scope discussion, refer to the migration phases in Section 8 and the monorepo structure in Section 6.*