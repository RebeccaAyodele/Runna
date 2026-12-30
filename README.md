# Runna

A peer-to-peer campus errand marketplace for university students, scoped to Obafemi Awolowo University (OAU). Verified students can post campus errands, discover open tasks, claim runs, upload photo proof, and confirm completion across both a native **Expo React Native** mobile app and a **Next.js** web/PWA client backed by an **Express + PostgreSQL** API.

---

## Visuals & Mascot

| Onboarding & Empty States (Waving) | Loading Errand Details (Walking) | Active & Completed States (Celebrating) |
| :---: | :---: | :---: |
| <img src="mobile/assets/images/pip-wave.png" width="160" alt="Pip waving" /> | <img src="mobile/assets/images/pip-carry.png" width="150" alt="Pip walking with backpack and books" /> | <img src="mobile/assets/images/pip-celebrate.png" width="160" alt="Pip celebrating" /> |

> Mobile app screen captures can be added to `docs/screenshots/` (`explore.png`, `task-details.png`, `create-errand.png`, `my-runs.png`) after your local run or preview build.

---

## What Is Implemented

### Mobile App (`mobile/` — Expo SDK 58 + Expo Router + TypeScript)
- **Onboarding & Auth:** 3-step swipeable onboarding with animated **Pip** mascot and pagination dots, 2-step Sign Up, 6-digit university email OTP verification, Sign In, and 2-step Forgot/Reset Password.
- **Persistent Sessions & Offline Support:** JWT persistence via `expo-secure-store` with `AsyncStorage` user fallback, `NetInfo` `OfflineBanner`, and persisted TanStack React Query cache so previously loaded errands stay viewable offline.
- **Explore Feed:** Auto-hiding greeting header, debounced search, **All open** / **Urgent** filters, cursor-based infinite pagination, and staggered Reanimated `TaskCard` entrance animations.
- **Create Errand (3-Step Flow):** Quick Naira reward presets (`₦500`–`₦2k`) + custom fee, letter-by-letter OAU campus location autocomplete (`From` / `To`), a `±30m` deadline time stepper, proof requirement presets, and a live card preview.
- **Task Details & Lifecycle:** Side-walking Pip loading state, pulsing 5-stage `StatusTimeline` (`open → claimed → in_progress → completed → confirmed`), bottom-sheet claim confirmation, 3-dot delete (for open errands) and dispute reporting, and Cloudinary proof-photo upload (`expo-image-picker`).
- **Notifications, Deep Linking & OTA:** `expo-notifications` push token registration, sticky Android **Active Run** notifications for claimed/in-progress runs, clickable `https://runna.app/tasks/<id>` / `runna://tasks/<id>` deep-link sharing, and `eas.json` + `expo-updates` OTA configuration.

### Web App (`frontend/` — Next.js 16 App Router + Tailwind CSS + PWA)
- Landing page, onboarding/auth flow, Explore feed, Task Details, Create Errand, Activity, and Profile aligned with the Runna design system (`#0284C7` Cerulean Sky, `#FF6B4A` Coral, `#FFC107` Marigold).

### Backend API (`backend/` — Node.js + Express 5 + PostgreSQL)
- **Auth & Security:** `@oauife.edu.ng` / `@student.oauife.edu.ng` email verification, 6-digit Resend OTP & password reset codes, Argon2 password hashing, JWT bearer auth, `helmet`, `cors`, and `express-rate-limit` (`authLimiter` and `taskLimiter`).
- **Tasks & Users:** Full CRUD/lifecycle endpoints (`/tasks`, `/tasks/:id/claim`, `/start`, `/complete`, `/confirm`, `/dispute`, `/cancel`), Cloudinary + Multer proof-photo uploads, user profile history (`/users/:id`), Expo Push API notifications (`/users/push-token`), and an idempotent OAU seed script (`src/scripts/seed-oau.ts`).

---

## Tech Stack

| Layer | Stack |
| :--- | :--- |
| **Mobile** | React Native `0.88`, Expo `SDK 58`, Expo Router, TypeScript, Reanimated, TanStack React Query, React Hook Form, Zod, `expo-secure-store`, `expo-notifications`, `expo-updates`, EAS |
| **Web / PWA** | Next.js `16`, React `19`, TypeScript, Tailwind CSS |
| **Backend** | Node.js, Express `5`, TypeScript, PostgreSQL (`pg` on Neon) |
| **Auth & Services** | JWT (`jsonwebtoken`), Argon2, Resend (email OTP), Cloudinary + Multer (proof photos) |

---

## Project Structure

```text
runna-app/
├── backend/    # Express 5 REST API, PostgreSQL models, migrations, OAU seed script
├── frontend/   # Next.js 16 web application & PWA
├── mobile/     # Expo React Native mobile application (Android / iOS)
└── .docs/      # DESIGN.md, errand_app_prd.pdf, errand_app_tdd.pdf
```

---

## Local Setup Guide

### Prerequisites
- **Node.js 20+** and **pnpm**
- A **PostgreSQL** database (e.g. [Neon](https://neon.tech))
- **Resend** API key (for OTP emails) and **Cloudinary** credentials (for proof-photo uploads)
- **Expo Go** on Android/iOS (or an Android Emulator)

### 1. Backend (`backend/`)

```powershell
cd backend
pnpm install
copy .env.example .env
```

Fill in `backend/.env`:
- `DATABASE_URL` — PostgreSQL connection string
- `JWT_SECRET` — random signing secret
- `RESEND_API_KEY` and `EMAIL_FROM` — email delivery for verification & password reset OTPs
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — proof image storage
- `CORS_ORIGIN` — `http://localhost:3000` (for local web)

Run migrations, optionally seed realistic OAU errands, and start the API server:

```powershell
pnpm migrate
pnpm exec tsx src/scripts/seed-oau.ts   # optional: seeds demo student + sample OAU errands
pnpm dev
```

The API runs on `http://localhost:5000` (`GET /health` returns `{ "status": "ok" }`).

> **Demo credentials (created by `seed-oau.ts`):** `tunde.adebayo@student.oauife.edu.ng` / `RunnaDemo2026!`

### 2. Mobile (`mobile/`)

```powershell
cd mobile
pnpm install
copy .env.example .env
```

`mobile/.env` defaults to `EXPO_PUBLIC_API_URL=http://localhost:5000` (in Expo Go, the API client automatically resolves your computer's LAN IP from Expo's `hostUri` so physical phones on the same Wi-Fi connect without manual IP edits).

Start Metro:

```powershell
npx expo start --clear
```

Scan the QR code in **Expo Go** (same Wi-Fi as your computer) or press `a` for an Android Emulator.

> **Preview APK & OTA Updates:** `mobile/eas.json` defines `development`, `preview` (Android APK), and `production` profiles. Build with `npx eas-cli build --profile preview --platform android` after setting `EXPO_PUBLIC_API_URL` to a reachable backend URL.

### 3. Web / PWA (`frontend/`)

```powershell
cd frontend
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

---

## Roadmap (Not Yet Implemented)

- **Payments & Escrow:** Paystack integration for holding funds on claim and releasing on confirmation.
- **Real-Time WebSockets:** Wiring `socket.io` in `backend/src/server.ts` for live feed/status updates without refetching.
- **Ratings & Trust Tiers:** Post-task star ratings, reviews, and reputation-gated high-value errands (`trustTier` currently defaults to `'new'`).
- **Proximity Sorting:** GPS distance calculation and nearest-first sorting on Explore.
- **Production Deployment:** Hosting `backend/` (e.g. Render) and `frontend/` (e.g. Vercel).

---

## Author

Built by **Rebecca Ayodele** — [GitHub](https://github.com/RebeccaAyodele)
