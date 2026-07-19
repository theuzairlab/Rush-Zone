# Rush Zone — Mobile App (Expo / React Native)

Production mobile player app. Converted from the vanilla JS prototype in `../../src/`.

## Stack

| Tool | Purpose |
|------|---------|
| **Expo 57** | Build, native APIs, OTA-ready |
| **Expo Router** | File-based navigation |
| **React Native 0.86** | Native UI |
| **TypeScript** | Type safety |
| **Reanimated** | Splash + progress animations |
| **expo-linear-gradient** | Brand gradients (cards, banners) |
| **lucide-react-native** | Icons |
| **AsyncStorage** | Auth, theme, balance (temp — NestJS later) |

## Folder Structure

```
mobile_app/src/
├── app/                    # Routes only (thin)
│   ├── _layout.tsx         # Root stack + splash + auth guard
│   ├── login.tsx
│   ├── (tabs)/             # Main 6-tab navigation
│   │   ├── home.tsx
│   │   ├── compete.tsx
│   │   ├── clans.tsx
│   │   ├── community.tsx
│   │   ├── wallet.tsx
│   │   └── profile.tsx
│   ├── tournament/[id].tsx
│   ├── clan/[id].tsx
│   ├── admin-profile/[id].tsx
│   ├── challenge.tsx
│   ├── live.tsx
│   ├── match-chat.tsx
│   ├── support-chat.tsx
│   ├── edit-profile.tsx
│   ├── create-clan.tsx
│   └── edit-clan/[id].tsx
├── screens/                # Page logic (converted from src/pages/)
├── components/             # Reusable UI (converted from src/components/)
├── providers/              # Theme, auth, balance context
├── constants/rush-theme.ts # Design tokens from style.css
├── lib/data/mock.ts        # Mock data (temp — API later)
└── utils/
```

## Route Mapping (Prototype → Expo)

| Vanilla hash route | Expo route |
|--------------------|------------|
| `#/home` | `/(tabs)/home` |
| `#/compete` | `/(tabs)/compete` |
| `#/clans` | `/(tabs)/clans` |
| `#/community` | `/(tabs)/community` |
| `#/wallet` | `/(tabs)/wallet` |
| `#/profile` | `/(tabs)/profile` |
| `#/login` | `/login` |
| `#/tournament/:id` | `/tournament/[id]` |
| `#/clan/:id` | `/clan/[id]` |
| `#/challenge` | `/challenge` |
| `#/live` | `/live` |
| `#/match-chat` | `/match-chat` |
| `#/support-chat` | `/support-chat` |
| `#/admin-profile/:id` | `/admin-profile/[id]` |
| `#/edit-profile` | `/edit-profile` |
| `#/create-clan` | `/create-clan` |
| `#/edit-clan/:id` | `/edit-clan/[id]` |

## Conventions

1. **`app/*.tsx` is thin** — imports from `screens/` only.
2. **Components mirror prototype** — `player-card`, `tournament-card`, etc.
3. **Theme via `useRushTheme()`** — colors from `constants/rush-theme.ts`.
4. **No imports from `web/` or `backend/`** — independent app.
5. **Mock data** in `lib/data/mock.ts` until NestJS API is ready.

## Run

```bash
cd Prod_Level/mobile_app
npm install
npm start
```

Press `i` for iOS simulator or `a` for Android.

## Migration Status

| Area | Status |
|------|--------|
| 6 tab screens | ✅ Converted |
| Stack screens (18 routes) | ✅ Converted |
| Splash sequence | ✅ Reanimated version |
| Bottom nav | ✅ Custom tab bar |
| NestJS API | ⏳ Pending |
| Push notifications | ⏳ Pending |
