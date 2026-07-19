# Quick notes

Full guides: [README.md](./README.md) · [SETUP.md](./SETUP.md) · [DEPLOY.md](./DEPLOY.md) · [PHASES.md](./PHASES.md)

## Default admin (change after seed / before public deploy)

| Field | Value |
|-------|-------|
| Email | `admin@rushzone.com` |
| Password | `AdminPass123!` |
| Gamertag | `TASEER` |
| Role | `superadmin` |

## Local ports

| Service | URL |
|---------|-----|
| API | `http://localhost:4000/api` |
| Admin web | `http://localhost:3000/admin/login` |
| Health | `http://localhost:4000/api/health` |

## Secrets reminder

- ImageKit **private** key and Supabase **service_role** → `backend/.env` only
- Never commit `.env` files
