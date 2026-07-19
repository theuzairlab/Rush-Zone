# Rush Zone — Web (Next.js)

Production web application for Rush Zone. Independent from `mobile_app/` and `backend/`.

## Stack

| Tool | Purpose |
|------|---------|
| **Next.js 16** | App Router, SSR/SSG for marketing, client routes for admin |
| **React 19** | UI components |
| **TypeScript** | Type safety |
| **Tailwind CSS v4** | Utility styling |
| **Framer Motion** | Page & section animations |
| **globals.css** | Brand tokens, shared primitives (`.card`, `.nav-link`, etc.) |
| **lucide-react** | Icons |

## Folder Structure

```
web/
├── app/
│   ├── layout.tsx              # Root layout + fonts
│   ├── globals.css             # Brand design tokens & shared CSS
│   ├── (pages)/                # Public marketing routes  → /
│   │   ├── layout.tsx
│   │   └── page.tsx
│   └── (admin)/                # Admin portal routes      → /admin/*
│       └── admin/
│           ├── login/page.tsx
│           ├── page.tsx        # redirects → /admin/overview
│           └── (dashboard)/
│               ├── layout.tsx  # Sidebar + auth guard
│               ├── overview/page.tsx
│               ├── tournaments/page.tsx
│               ├── users/page.tsx
│               ├── financials/page.tsx
│               ├── support/page.tsx
│               └── announcements/page.tsx
├── components/
│   ├── admin/
│   │   ├── auth/               # Login form
│   │   ├── layout/             # Sidebar, topbar, shell
│   │   └── features/           # Page-level admin panels (migrated from Vite)
│   ├── marketing/              # Landing page sections
│   └── ui/                     # Shared UI primitives (future)
├── lib/
│   ├── auth/                   # Session helpers (temp — NestJS later)
│   └── data/                   # Mock data (temp — API client later)
├── hooks/
└── types/
```

## Route Groups

Next.js **route groups** `(pages)` and `(admin)` organize code without affecting URLs:

| Group | URL | Purpose |
|-------|-----|---------|
| `(pages)` | `/` | Marketing / landing |
| `(admin)` | `/admin/login`, `/admin/overview`, … | Admin dashboard |

## Conventions

1. **Pages are thin** — `app/.../page.tsx` only imports a feature component.
2. **Feature logic lives in** `components/admin/features/` or `components/marketing/`.
3. **Branding in** `globals.css` — not scattered across components.
4. **Tailwind for layout/spacing** — CSS variables for brand colors.
5. **Framer Motion** for enter animations; avoid inline animation CSS.
6. **No imports from** `mobile_app/` or `backend/` — call HTTP API when ready.

## Development

```bash
cd Prod_Level/web
npm install
npm run dev
```

- Marketing: http://localhost:3000
- Admin login: http://localhost:3000/admin/login (dev pass: `admin123`)

## Migration Status

| Area | Status |
|------|--------|
| Marketing landing | ✅ Scaffolded |
| Admin dashboard | ✅ Migrated from Vite admin-dashboard |
| NestJS API integration | ⏳ Pending |
| Supabase Auth | ⏳ Pending |

## AI Development Rules

When adding features, always specify:

1. Route group: `(pages)` or `(admin)`
2. Component path: `components/admin/features/...` or `components/marketing/...`
3. Use `@/` imports
4. Reference prototype UI in `../../admin-dashboard/` or `../../src/` for layout only
