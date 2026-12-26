<div align="center">

<img src="./image/HealthHelp%20Caring%20Heart%20Logo.png" alt="HealthHelp logo" width="260" />

# HealthHelp

**Your Health, Our Priority**

A modern telehealth and specialist appointment booking web application for patients, doctors, and administrators.

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
<br />
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Better Auth](https://img.shields.io/badge/Better_Auth-1.7-4F46E5?style=for-the-badge)](https://www.better-auth.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Stripe](https://img.shields.io/badge/Stripe-Checkout-635BFF?style=for-the-badge&logo=stripe&logoColor=white)](https://stripe.com/)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Routes](#routes)
- [API Routes](#api-routes)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Authentication and Roles](#authentication-and-roles)
- [Booking and Payment Flow](#booking-and-payment-flow)
- [Theming](#theming)
- [Companion API](#companion-api)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Current Limitations](#current-limitations)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

**HealthHelp** connects patients in Bangladesh with verified medical specialists for **in-person chamber visits** and **online consultations**. The platform combines specialist discovery, real-time schedule and slot visibility, transparent BDT consultation fees, Stripe-powered checkout, and dedicated dashboards for patients, doctors, and administrators.

This repository contains the **Next.js frontend** for HealthHelp. It includes:

- Public marketing and discovery pages built with the Next.js App Router and React Server Components.
- Role-gated Patient, Doctor, and Admin consoles with a shared sidebar shell.
- Better Auth authentication with email/password, optional Google OAuth, and role/verification fields.
- JWT-bearing API calls: a server-side `/api/token` route signs a short-lived HS256 Bearer JWT (via `jose`) for the active Better Auth session, and shared browser/server fetch helpers attach it to companion API requests.
- Server-side catalog, trust-data, and doctor-queue access to MongoDB.
- Next.js Route Handlers for Stripe Checkout, payment verification, webhooks, and authenticated doctor workflows.
- Integration with the companion **Express + MongoDB API** for core domain operations such as booking, schedules, verification, admin management, AI chat, and image uploads.

---

## Features

### For Patients

- **Find specialists** — Search by doctor name, specialty, hospital, or area, filter by specialty, and browse paginated results.
- **Review doctor profiles** — View qualifications, experience, consultation fee, bio, chamber details, and weekly schedules.
- **Book in-person or online** — Choose an available date and time slot, select the consultation type, and confirm with a contact phone number.
- **Pay securely with Stripe** — Complete payment in BDT through Stripe Checkout, with a live countdown for unpaid bookings and support for retrying a cancelled payment.
- **Track appointments and payments** — View appointment details, payment history, and download PDF consultation receipts.
- **Use the AI Health Assistant** — Ask health questions, use suggested prompts, and receive recommended departments and doctors. Chat history is stored in `localStorage`.
- **Manage profile** — Update name and phone number from the Patient Portal.

### For Doctors

- **Doctor onboarding** — Register as a Doctor / Operator and receive verification reminders on the homepage until the application is approved.
- **Doctor or clinic verification** — Submit a guided verification application with credentials, license details, practice information, profile image, and supporting documents.
- **Specialist overview** — See today's appointments, pending queue, completed consultations, and ratings.
- **Schedule and slot management** — Create, edit, and remove weekly chambers with weekdays, start/end times, breaks, slot duration, capacity, fees, and consultation types.
- **Patient queue and consultation workspace** — View the signed-in doctor's patient queue (only bookings with a successful `payment` record are included; unpaid bookings are excluded from queues, KPIs, and analytics), move consultations through `waiting`, `in_progress`, `completed`, and `cancelled`, and save diagnosis, clinical notes, and prescriptions.
- **Analytics** — Review total earnings, in-person vs. online consultations, completion rate, and monthly performance.
- **Profile settings** — Update account details and the public doctor profile, including specialty, qualifications, experience, fee, workplace, working area, bio, and avatar.

### For Administrators

- **Admin overview** — View platform KPI cards, monthly revenue chart, top specialties, and recent transactions.
- **Verification center** — Review doctor and clinic applications, inspect submitted documents, and approve or reject with a review note.
- **Doctor management** — Search and filter doctor records, inspect credentials and documents, and review verification/account status.
- **User management** — Search users, change roles, and suspend or reactivate accounts.
- **Transaction audit** — Search and paginate payment transactions.
- **Admin profile settings** — Update admin account details and avatar.

### Platform and UX

- Responsive public site with hero and doctor search, specialties, top doctors, healthcare CTA, Bangladesh division map, how-it-works steps, and trust metrics/testimonials.
- Departments directory with live doctor counts.
- Role-aware navigation and user menus for Patient, Doctor, and Admin accounts.
- Server-side role guards on all dashboard layouts, redirecting unauthorized visitors to `/unauth`.
- Light and dark themes with persistent preference and a `D` keyboard shortcut.
- Accessibility-minded patterns: semantic landmarks, labelled controls, focus-visible styles, and reduced-motion support.
- Custom 404 and access-restricted pages that match the HealthHelp visual language.
- Next.js image optimization for local assets and approved `i.ibb.co` images.

---

## Tech Stack

| Area | Technology | Notes |
| --- | --- | --- |
| Framework | **Next.js 16** (App Router) | Server Components, Route Handlers, `next/font` (Geist), `next/image` |
| UI runtime | **React 19** + **TypeScript 5** | Strict TypeScript, client and server components |
| Styling | **Tailwind CSS v4**, `tw-animate-css` | CSS-first configuration with design tokens in `app/globals.css` |
| Components | **shadcn/ui** (`base-nova` style) + **Base UI** | Accessible primitives and project UI components under `components/ui` |
| Icons and motion | **lucide-react**, **framer-motion** | Reduced-motion hook used for animation-heavy sections |
| Authentication | **Better Auth 1.7** + **jose 6 (JWT)** + MongoDB adapter | Email/password, optional Google OAuth, custom role/verification fields; `jose` signs HS256 Bearer JWTs for the companion API |
| Database | **MongoDB Node driver 7** | Direct server-side reads for catalog, trust data, and doctor workflows |
| Payments | **Stripe Node SDK 23** + `@stripe/stripe-js` | Hosted Stripe Checkout, webhook verification, BDT payments |
| Theming | **next-themes** | Class-based light/dark themes, light default |
| Tooling | **ESLint 10**, **Prettier 3** + Tailwind plugin | `eslint-config-next`, formatting config in `.prettierrc` |

---

## Architecture

```mermaid
flowchart LR
    subgraph Browser["Browser"]
        UI["Public site and role consoles"]
    end

    subgraph NextApp["Next.js App"]
        SC["Server Components<br/>catalog, trust data, doctor overview"]
        RH["Route Handlers<br/>/api/*"]
        BA["Better Auth<br/>/api/auth/*"]
        Token["/api/token<br/>signs Bearer JWT"]
    end

    subgraph Services["Data and Services"]
        Mongo[("MongoDB<br/>HealthHelp")]
        API["Companion Express API<br/>/api/v1/*"]
        Stripe["Stripe Checkout"]
    end

    UI --> SC
    UI --> RH
    UI --> BA
    UI -->|"session cookie"| Token
    UI -->|"REST calls + Bearer JWT<br/>NEXT_PUBLIC_API_URL"| API
    SC --> Mongo
    SC -->|"serverAuthFetch<br/>Bearer JWT"| API
    BA --> Mongo
    Token --> Mongo
    RH --> Mongo
    RH -->|"serverAuthFetch / x-internal-secret"| API
    API --> Mongo
    RH -->|"create Checkout Session"| Stripe
    Stripe -->|"checkout.session.completed webhook"| RH
```

**Data-access patterns**

- **Catalog and dashboard server code** reads MongoDB directly (`lib/catalog.ts` for the public doctor directory, `lib/trust-db.ts` for homepage trust metrics, and `lib/doctor-db.ts` for the doctor overview, patient queue, and analytics).
- **Interactive domain workflows** in client components call the companion API from `NEXT_PUBLIC_API_URL` (defaults to `http://localhost:5000`). Protected calls go through `authFetch` (`lib/api-client.ts`), which obtains an in-memory Bearer JWT from `POST /api/token`, sends `Authorization: Bearer <jwt>`, and retries once with a refreshed token after a `401`.
- **JWT token bridge** — `app/api/token/route.ts` reads the active Better Auth session with `getServerSessionUser`, signs an HS256 JWT with `jose` (`signApiTokenForUser` in `lib/api-server.ts`) using `JWT_SECRET` and `JWT_EXPIRES_IN` (default `1h`), and returns it to the browser. The companion API verifies the same token with the same `JWT_SECRET`.
- **Next.js Route Handlers** act as a thin backend-for-frontend: they enforce the doctor session where needed, read MongoDB for doctor queues, verify Stripe sessions, and forward trusted server-to-server calls to the companion API. Server Components and Route Handlers call protected API routes through `serverAuthFetch` (`lib/api-server.ts`), which signs a short-lived Bearer JWT for the current Better Auth user; Stripe payment confirmation and webhook handlers instead send `x-internal-secret` when `INTERNAL_API_SECRET` is configured.
- **Better Auth** talks to MongoDB directly through its adapter. See [Authentication and Roles](#authentication-and-roles).
- **Demo fixtures** live in `data/{admin,doctor,patient}/*.mock.ts` as typed sample console data; the homepage trust endpoint also falls back to clearly labelled demo values (`source: "demo"`) when there is not enough live MongoDB data.

---

## Project Structure

```text
.
├── app/
│   ├── (auth)/
│   │   ├── sign-in/page.tsx
│   │   └── sign-up/page.tsx
│   ├── (Dashboard)/
│   │   ├── admin/                 # Overview, verifications, doctors, users, transactions, profile
│   │   ├── doctor/                # Overview, schedule, patients, analytics, settings, profile
│   │   ├── patient/               # Overview, appointments, bookings/[bookingId], payments, profile
│   │   ├── components/            # Dashboard sidebar
│   │   └── layout.tsx             # Shared sidebar shell
│   ├── api/
│   │   ├── auth/[...all]/         # Better Auth handler
│   │   ├── token/                 # POST /api/token: signs a short-lived Bearer JWT
│   │   ├── bookings/[bookingId]/verify-payment/
│   │   ├── checkout_sessions/
│   │   ├── doctor/patients/       # Doctor queue, status, and consultation handlers
│   │   ├── home/trust/
│   │   └── stripe/webhook/
│   ├── about/
│   ├── ai-health-assistant/
│   ├── contact/
│   ├── departments/
│   ├── doctor/verify/
│   ├── specialists/[id]/
│   ├── specialists/
│   ├── success/
│   ├── unauth/
│   ├── globals.css
│   ├── layout.tsx
│   ├── not-found.tsx
│   └── page.tsx
├── components/
│   ├── admin/                     # Admin shell, modal, revenue chart, status badge
│   ├── auth/                      # Auth layout, forms, fields, Google button, image upload
│   ├── contact/                   # Contact page client
│   ├── home/                      # Hero, search, specialties, top doctors, trust metrics, etc.
│   ├── layout/                    # Navbar, footer, public chrome, theme toggle, user menu
│   ├── specialists/               # Doctor schedule and booking modal
│   ├── ui/                        # Reusable UI primitives
│   ├── verification/              # Doctor and clinic verification forms
│   └── theme-provider.tsx
├── data/                          # TypeScript models and *.mock.ts fixtures for admin/doctor/patient screens
├── hooks/                         # use-api, use-mobile, use-prefers-reduced-motion
├── image/                         # Locally imported brand, hero, and CTA imagery
├── lib/
│   ├── api-client.ts              # Browser authFetch, getApiToken, clearApiToken (Bearer JWT)
│   ├── api-server.ts              # Server JWT signer and serverAuthFetch wrapper
│   ├── auth.ts / auth-client.ts   # Better Auth server and client setup
│   ├── auth-errors.ts
│   ├── catalog.ts                 # Server-side doctor directory and specialty reads
│   ├── doctor-db.ts               # Doctor overview, patients, schedules, analytics queries
│   ├── doctors.ts                 # Shared doctor types and admin doctor fetch helper
│   ├── mongodb.ts                 # Cached MongoDB connection
│   ├── motion.ts
│   ├── patient-api.ts             # Patient booking/payment API adapters
│   ├── payments.ts                # Booking/payment types and provider config
│   ├── specialties.tsx            # Specialty icon rules and glyph renderer
│   ├── stripe.ts                  # Server-only Stripe client
│   ├── trust.ts / trust-db.ts     # Homepage trust metrics and testimonial logic
│   ├── upload.ts                  # Image upload through the companion API
│   ├── utils.ts
│   └── validation.ts
├── public/                        # Doctor portraits and testimonial images
├── scripts/
│   └── seed-catalog.mjs           # Seed specialties and sample doctor catalog records
├── components.json                # shadcn/ui configuration (base-nova)
├── eslint.config.mjs
├── next.config.ts                 # Remote image allowlist for i.ibb.co
├── package.json
├── postcss.config.mjs
├── tsconfig.json
└── .prettierrc
```

---

## Routes

Role-protected dashboard layouts check `session.user.role` on the server and redirect anyone who is signed out or has a different role to `/unauth`.

### Public and Authentication Routes

| Route | Access | Description |
| --- | --- | --- |
| `/` | Public | Homepage: verification alert, hero with doctor search, specialties, top doctors, healthcare CTA, division map, how-it-works, and trust metrics/testimonials. |
| `/specialists` | Public | Searchable, paginated directory of approved, non-suspended doctors. Supports `q`, `specialty`, `page`, and `division` (used as a search fallback). |
| `/specialists/[id]` | Public | Doctor profile with bio, qualifications, fee, chambers, schedules, and booking modal. Booking requires sign-in. |
| `/departments` | Public | Medical departments with live doctor counts and links to filtered specialist results. |
| `/ai-health-assistant` | Public | AI chat assistant with suggested prompts, chat history, and recommended departments/doctors. |
| `/about` | Public | Mission, vision, advisory team, partner medical centers, and clinical standards. |
| `/contact` | Public | Support contact information, support hubs, emergency guidance, and ticket panel. |
| `/doctor/verify` | Public (intended for doctors) | Choose and submit either a doctor verification or clinic verification application. |
| `/unauth` | Public | Friendly "Access Restricted" page for missing or mismatched dashboard roles. |
| `/success` | Public | Stripe Checkout confirmation utility; expects a `session_id` query parameter. The booking flow normally returns to `/patient/bookings/[bookingId]`. |
| `/sign-in` | Public | Email/password sign-in with "Remember me" and optional Google sign-in. |
| `/sign-up` | Public | Create a Patient or Doctor account with optional avatar upload; also supports Google sign-up (defaults to Patient role). |
| Any unmatched route | Public | Custom 404 page via `app/not-found.tsx` with links to specialists, departments, AI assistant, and support. |

### Patient Portal (`role: "patient"`)

| Route | Description |
| --- | --- |
| `/patient` | Patient overview with appointment KPIs, next upcoming appointment, and recent records. |
| `/patient/appointments` | Appointment list with search, status filters, detail modal, and cancellation dialog. |
| `/patient/bookings/[bookingId]` | Booking details, payment countdown, Stripe checkout trigger, and return-from-checkout verification. |
| `/patient/payments` | Payment history with search, detail modal, and downloadable PDF receipts. |
| `/patient/profile` | Update name and phone number for the signed-in patient. |

### Doctor Portal (`role: "doctor"`)

| Route | Description |
| --- | --- |
| `/doctor` | Specialist overview: today's appointments, pending queue, completed visits, and ratings. |
| `/doctor/schedule` | Manage weekly schedules, chambers, time slots, fees, and consultation types. |
| `/doctor/patients` | Patient queue with status updates and consultation workspace (diagnosis, notes, prescriptions). |
| `/doctor/analytics` | Earnings and consultation analytics with monthly performance chart. |
| `/doctor/settings` | Account and public doctor profile settings. |
| `/doctor/profile` | Redirects to `/doctor/settings`. |

### Admin Portal (`role: "admin"`)

| Route | Description |
| --- | --- |
| `/admin` | Admin overview with KPIs, monthly revenue chart, top specialties, and recent transactions. |
| `/admin/verifications` | Review, approve, or reject doctor and clinic verification applications. |
| `/admin/doctors` | Doctor directory with verification/account filters and credential/document review. |
| `/admin/users` | User directory with role changes and account suspension/reactivation. |
| `/admin/transactions` | Searchable, paginated transaction audit view. |
| `/admin/profile` | Admin account and avatar settings. |

---

## API Routes

These Next.js Route Handlers live under `app/api/` and run on the server.

| Route | Methods | Purpose |
| --- | --- | --- |
| `/api/auth/[...all]` | `GET`, `POST` | Better Auth catch-all handler (`toNextJsHandler`). |
| `/api/token` | `POST` | Verifies the active Better Auth session and signs a short-lived HS256 Bearer JWT with `jose` (`JWT_SECRET`, `JWT_EXPIRES_IN`) for companion API calls. Returns `401` when no user is signed in. |
| `/api/checkout_sessions` | `POST` | Validates a booking with the companion API using a server-signed Bearer JWT (`serverAuthFetch`), creates a Stripe Checkout Session for the consultation fee in BDT, and returns the hosted checkout URL and session ID. |
| `/api/bookings/[bookingId]/verify-payment` | `POST` | Verifies that a Stripe session belongs to the booking and is paid, then forwards payment details to the companion API's booking verification endpoint with `x-internal-secret` when configured. |
| `/api/stripe/webhook` | `POST` | Verifies the Stripe signature, handles `checkout.session.completed`, and marks the booking paid through the companion API. |
| `/api/doctor/patients` | `GET` | Returns the signed-in doctor's patient queue from MongoDB. |
| `/api/doctor/patients/[id]/status` | `PATCH` | Updates consultation status (`waiting`, `in_progress`, `completed`, `cancelled`) for a booking owned by the signed-in doctor. |
| `/api/doctor/patients/[id]/consultation` | `PATCH` | Saves diagnosis, consultation notes, and prescriptions for a booking owned by the signed-in doctor. |
| `/api/home/trust` | `GET` | Builds homepage trust metrics and testimonials from MongoDB, using clearly labelled sample values when live data is insufficient. |

**Calling protected companion API routes**

- **Browser components/pages** use `authFetch` from `lib/api-client.ts`. It fetches `POST /api/token` once, caches the JWT in memory, sends `Authorization: Bearer <jwt>`, and refreshes + retries once on a `401`.
- **Server Components and Route Handlers** use `serverAuthFetch` from `lib/api-server.ts`, which signs a JWT for the current Better Auth session on the server (`getServerApiToken` / `signApiTokenForUser`).
- **Sign-out handlers** call `clearApiToken()` before `authClient.signOut()` so a stale token is not reused after logout.
- Protected companion API calls without a valid Bearer JWT return `401`; a valid token whose role does not match (for example a patient calling an admin endpoint) returns `403`.

---

## Getting Started

### Prerequisites

- **Node.js 20.9 or newer** (required by Next.js 16)
- **npm** (the repository uses `package-lock.json`)
- **MongoDB** (local instance or MongoDB Atlas)
- The **companion HealthHelp API** ([`caresync-api`](https://github.com/md-towhidul-islam0/caresync-api)) running and reachable, by default at `http://localhost:5000`
- A **Stripe** account with test keys for checkout and webhook testing
- Optional: **Google OAuth** credentials for Google sign-in
- Optional: **Stripe CLI** for forwarding webhooks during local development

### 1. Clone and install

```bash
git clone https://github.com/md-towhidul-islam0/caresync-client.git
cd caresync-client
npm install
```

If you are working inside the full `A-10` workspace, run the commands from the `client/` directory instead.

### 2. Configure environment variables

Create a `.env` file in the project root. Use the template and descriptions in [Environment Variables](#environment-variables). Never commit `.env` — it is git-ignored.

### 3. Start the companion API

The client expects the API at `http://localhost:5000` by default. In a separate terminal, from the API repository or the sibling `api/` folder:

```bash
npm install
npm run dev
```

Make sure the API is configured to listen on port `5000` (for example, `PORT=5000` in the API `.env`), allows the client origin via CORS (`FRONTEND_URL=http://localhost:3000`), shares the same MongoDB database, and uses the same `JWT_SECRET` as the client `.env` (otherwise protected API calls return `401`). See the [Companion API](#companion-api) section for the endpoints the client consumes.

### 4. Seed catalog data (optional)

Populate the `specialties` and sample doctor records for local development:

```bash
npm run seed:catalog
```

The script is safe to re-run: records are upserted by slug, and stale seeded records are removed.

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 6. Forward Stripe webhooks locally (optional but recommended)

In another terminal:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Copy the printed `whsec_...` signing secret into `STRIPE_WEBHOOK_SECRET` in `.env`, then restart the dev server if it was already running. The webhook handles `checkout.session.completed`; the booking page also verifies the payment when Stripe redirects back with `session_id`.

### 7. Create staff accounts

- **Doctor**: Sign up with the Doctor / Operator option, then complete `/doctor/verify` and approve the application as an admin.
- **Admin**: Sign up normally, then promote the user in MongoDB by setting `role: "admin"` on their `user` document (see [Authentication and Roles](#authentication-and-roles)).

---

## Environment Variables

All variables are server-side unless prefixed with `NEXT_PUBLIC_`. Values below are placeholders only.

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string used by `lib/mongodb.ts` and `scripts/seed-catalog.mjs`. Falls back to `MONGODB_ULI` if omitted. |
| `MONGODB_ULI` | Yes | MongoDB connection string used by `lib/auth.ts` for Better Auth. Set it to the **same value** as `MONGODB_URI`. If omitted, auth falls back to a local MongoDB URI. |
| `MONGODB_DB` | No | Database name for direct MongoDB helpers and the seed script. Defaults to `HealthHelp`. Better Auth is currently configured to use the `HealthHelp` database. |
| `BETTER_AUTH_SECRET` | Yes | Secret used by Better Auth to sign sessions and tokens. Use a long random value. |
| `BETTER_AUTH_URL` | Yes | Public base URL of this client, e.g. `http://localhost:3000` in development. Must match the URL users sign in from. |
| `NEXT_PUBLIC_API_URL` | Yes | Base URL of the companion API. Falls back to `http://localhost:5000` in code. Browser requests go directly to this URL, so the API must allow the client origin via CORS. |
| `JWT_SECRET` | Yes (production) | Secret used by `jose` in `lib/api-server.ts` and `app/api/token/route.ts` to sign HS256 Bearer JWTs for the companion API. Must be **the same value** as the API's `JWT_SECRET`. If omitted, both sides fall back to a shared development-only default that must not be used in production. |
| `JWT_EXPIRES_IN` | No | Bearer token lifetime accepted by `jose` (for example `1h`, `30m`, `7d`). Defaults to `1h`. Set the same value on the API if you want matching reported expiry. |
| `INTERNAL_API_SECRET` | Recommended | Shared secret sent as the `x-internal-secret` header on server-to-server payment verification/webhook calls (`POST /api/v1/booking/:id/verify-payment`). Set the same value on the API. |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth client ID. Google sign-in is enabled only when both Google variables are set. |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth client secret. Authorized redirect URI: `<client-origin>/api/auth/callback/google`. |
| `STRIPE_SECRET_KEY` | Yes (for payments) | Stripe secret key used by checkout session creation, payment verification, webhook handling, and `/success`. |
| `STRIPE_WEBHOOK_SECRET` | Yes (for webhooks) | Stripe webhook signing secret for `/api/stripe/webhook`, from the Stripe Dashboard or Stripe CLI. |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Optional | Reserved for client-side Stripe.js usage. The current checkout flow uses a server-created hosted Checkout URL, so this is not required at the moment. |

### Example `.env`

```dotenv
# Better Auth
BETTER_AUTH_SECRET=replace-with-a-long-random-secret
BETTER_AUTH_URL=http://localhost:3000

# MongoDB
MONGODB_URI=mongodb://127.0.0.1:27017/HealthHelp
MONGODB_ULI=mongodb://127.0.0.1:27017/HealthHelp
MONGODB_DB=HealthHelp

# Companion API
NEXT_PUBLIC_API_URL=http://localhost:5000
JWT_SECRET=replace-with-the-same-jwt-secret-used-by-the-api
JWT_EXPIRES_IN=1h
INTERNAL_API_SECRET=replace-with-the-same-secret-used-by-the-api

# Google OAuth (optional)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Stripe
STRIPE_SECRET_KEY=sk_test_replace_me
STRIPE_WEBHOOK_SECRET=whsec_replace_me
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_replace_me
```

> **Note:** `NEXT_PUBLIC_*` variables are inlined at build time. Restart the dev server after editing `.env`, and redeploy after changing them in production. `JWT_SECRET` must be identical in this client and the companion API; a mismatch makes every protected API request return `401`.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server on port `3000`. |
| `npm run build` | Create a production build. |
| `npm run start` | Serve the production build. |
| `npm run lint` | Run ESLint with the Next.js core-web-vitals and TypeScript rules. |
| `npm run typecheck` | Run TypeScript type checking with `tsc --noEmit`. |
| `npm run format` | Format `**/*.{ts,tsx}` with Prettier and the Tailwind class sorter. |
| `npm run seed:catalog` | Seed or refresh specialties and sample doctor catalog records in MongoDB. |

---

## Authentication and Roles

### Roles

| Role | Portal / Access | How it is assigned |
| --- | --- | --- |
| `patient` | Patient Portal (`/patient/*`) | Default role on email sign-up and all Google sign-ups. Can be changed by an admin. |
| `doctor` | Doctor Portal (`/doctor/*`) plus `/doctor/verify` | Chosen during email sign-up, or promoted by an admin. Public listing requires verification approval. |
| `admin` | Admin Portal (`/admin/*`) | Not available through public sign-up. Assign `role: "admin"` to a user in MongoDB or through backend tooling. |

### How authentication works

- **Better Auth** is configured in `lib/auth.ts` with the MongoDB adapter and the `HealthHelp` database.
- **Email and password** sign-in/sign-up are enabled.
- **Google OAuth** is registered only when both `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are present. Account linking is enabled for the trusted Google provider, and local email verification is not required for linking because email delivery is not configured yet.
- Custom user fields added by Better Auth:
  - `role` — defaults to `"patient"`
  - `phone` — optional contact number
  - `isVerified` — defaults to `false`
  - `verificationStatus` — defaults to `"unverified"`; used with states such as `pending`, `approved`, and `rejected`
- `lib/auth-client.ts` exports the typed client (`authClient`, `signIn`, `signUp`, `useSession`) with inferred additional fields.
- Sign-up supports uploading an avatar through the companion API upload endpoint (ImgBB). New email sign-ups are created with `verificationStatus: "unverified"`.
- Server components and Route Handlers read the session with `auth.api.getSession({ headers })`; client components use `authClient.useSession()`.
- Dashboard layouts (`app/(Dashboard)/admin/layout.tsx`, `doctor/layout.tsx`, `patient/layout.tsx`) redirect to `/unauth` when the session role does not match the portal.
- Doctor Route Handlers require an authenticated session, and consultation/status mutations only update bookings where `doctorId` matches the signed-in doctor.
- Public doctor directories only expose doctors with `verificationStatus: "approved"` who are not suspended.

### API JWT flow

The companion API protects booking, payment, slot, and admin routes with stateless **Bearer JWTs** instead of cross-origin session cookies:

- **Issuance** — `POST /api/token` (this app) verifies the Better Auth session and signs an HS256 JWT with `jose` using `JWT_SECRET`. Claims are `sub` (user ID), `role`, optional `email` and `name`, plus `iat` and `exp` from `JWT_EXPIRES_IN` (default `1h`). The token is cached in memory on the client (never `localStorage`) and refreshed on reload or after a `401`.
- **Browser calls** — protected API calls use `authFetch` (`lib/api-client.ts`), which attaches `Authorization: Bearer <jwt>` and retries once with a fresh token on `401`.
- **Server calls** — `serverAuthFetch` (`lib/api-server.ts`) signs a JWT for the signed-in Better Auth user and attaches it to API requests from Server Components and Route Handlers.
- **Protected routes on the companion API**:
  - `POST /api/v1/booking`, `GET /api/v1/booking/my`, `GET /api/v1/booking/:id`, `POST /api/v1/booking/:id/checkout`
  - `GET /api/v1/payment/my`, `GET /api/v1/payment/booking/:bookingId`
  - `/api/appointments/*` and `/api/slots` (JWT-protected aliases of booking operations and slot lookup)
  - `/api/admin/*` and `/api/v1/admin/*` (requires `role: "admin"`)
- **Status codes** — missing, malformed, or expired tokens return `401`; a valid token with a disallowed role (for example a patient or doctor token on admin routes) returns `403`; a confirmed-slot collision on booking/checkout/payment confirmation returns `409`.
- **Public routes** — doctor directory and `/api/v1/doctor/search`, departments, schedules, verification submissions, AI chat, image uploads, `/api/analytics/operator`, and the legacy public slot list (`GET /api/v1/booking/slots`) do not require a token.
- **Logout** — the sidebar, admin shell, and navbar sign-out handlers call `clearApiToken()` before `authClient.signOut()` so the cached token is dropped. Issued JWTs remain valid until expiry because they are stateless.
- **Role changes and suspension** — a token carries the role captured at issuance. After an admin changes a user's role or suspends the account, the user must obtain a new token (sign out/in or refresh the cached token) for the change to take effect.

### Creating the first admin

1. Create an account through `/sign-up`.
2. Promote it in MongoDB (for example with `mongosh`):

```js
db.getSiblingDB("HealthHelp")
  .user.updateOne(
    { email: "admin@example.com" },
    { $set: { role: "admin" } }
  );
```

3. Sign out and sign in again (or refresh the session) so the new role is reflected in the UI.

> **Not yet wired:** password reset currently shows a "coming soon" message, and email verification emails are not sent yet.

---

## Booking and Payment Flow

1. **Choose a doctor and schedule** — On `/specialists/[id]`, the patient opens a chamber schedule, picks a date and an available time slot (loaded from the public `GET /api/v1/booking/slots` endpoint), selects `in_person` or `online`, and enters a contact phone number.
2. **Create the booking** — Once signed in, the client sends `POST /api/v1/booking` with `authFetch` (attaching the Bearer JWT from `/api/token`). The backend derives the patient identity from the token, rejects slots already confirmed for that doctor/date/time with `409` (the modal shows the API's message), checks capacity and duplicates, creates an unpaid booking with an expiry timestamp, and returns its `_id`.
3. **Open the booking page** — The patient is redirected to `/patient/bookings/[bookingId]`, which fetches the booking with `authFetch` (Bearer JWT), displays appointment details, and shows a live payment countdown.
4. **Start checkout** — "Pay Now" calls `POST /api/checkout_sessions` on this Next.js app. The route validates the booking with `POST /api/v1/booking/[bookingId]/checkout` using a server-signed Bearer JWT (`serverAuthFetch`), converts the consultation fee to paisa (`fee × 100`), creates a Stripe Checkout Session in BDT, and returns the hosted URL. The browser is redirected to Stripe.
5. **Return and verify** — Stripe redirects back to `/patient/bookings/[bookingId]?session_id=...`. The page calls `POST /api/bookings/[bookingId]/verify-payment`, which retrieves the session, checks that `metadata.bookingId` matches and `payment_status === "paid"`, then forwards the result to `POST /api/v1/booking/[bookingId]/verify-payment` on the companion API (with `x-internal-secret` when `INTERNAL_API_SECRET` is configured).
6. **Webhook confirmation** — For server-side confirmation, Stripe sends `checkout.session.completed` to `POST /api/stripe/webhook`. The route verifies the signature with `STRIPE_WEBHOOK_SECRET` and calls the same backend verification endpoint, sending `x-internal-secret` when configured.
7. **After payment** — The confirmed booking and payment record appear in `/patient/appointments` and `/patient/payments` (both fetched with `authFetch`); paid patients can download a PDF receipt.

**Payment notes**

- **Stripe is the only enabled provider.** SSLCommerz appears in the provider list as "Coming Soon", and `/api/checkout_sessions` rejects any method other than `"stripe"`.
- **Confirmed-slot collisions** return `409` (`"This time slot is already booked for this doctor. Please choose another slot."`) when another confirmed booking exists for the same doctor, date, and start time; the booking modal surfaces this message and asks the patient to pick another slot.
- If the patient cancels on Stripe, they return to `/patient/bookings/[bookingId]?canceled=true` and can retry while the payment countdown has not expired.
- Payment pages and checkout fail with `401` if the session is missing or expired; `authFetch` refreshes the JWT once and retries, while server-side calls need an active Better Auth session to sign a token.
- The Stripe webhook and the return-page verification are complementary; configure both for reliable confirmation.

---

## Theming

HealthHelp ships with a complete light and dark theme:

- `ThemeProvider` (`components/theme-provider.tsx`) wraps the app with `next-themes`:
  - `attribute="class"`
  - `defaultTheme="light"`
  - `themes={["light", "dark"]}`
  - `enableSystem={false}`
  - `storageKey="healthhelp-theme"`
- `ThemeToggle` (`components/layout/theme-toggle.tsx`) appears in the navbar and dashboard sidebar footers.
- Pressing **`D`** toggles the theme when focus is not inside an input, textarea, select, or content-editable element and no modifier key is held.
- `app/globals.css` defines:
  - `@custom-variant dark (&:where(.dark, .dark *));`
  - Semantic CSS tokens for surfaces, text, borders, charts, and sidebar in `:root` and `.dark`.
  - A blue/teal/slate brand palette with soft `#edf8fa` section backgrounds.
- When adding or changing UI, include `dark:` styles and verify both themes. Use the `usePrefersReducedMotion` hook for new motion-heavy sections.

---

## Companion API

The client talks to the companion Express + MongoDB API ([`caresync-api`](https://github.com/md-towhidul-islam0/caresync-api)) at `NEXT_PUBLIC_API_URL`. The API is a separate service and is **not included** in this repository.

| Area | Endpoints consumed by the client |
| --- | --- |
| Auth (optional direct API auth) | `POST /api/v1/auth/login`<br/>`POST /api/v1/auth/token`<br/>`GET /api/v1/auth/me` — this client normally signs its own JWTs in `/api/token` instead |
| Catalog and profile | `GET /api/v1/doctor`<br/>`GET /api/v1/doctor/search?department=&minFee=&maxFee=&location=&q=&sort=&page=&limit=` (compound search with sorting and server-side pagination; available to API consumers) <br/>`GET /api/v1/department`<br/>`GET /api/v1/doctor/profile?userId=...`<br/>`PATCH /api/v1/doctor/profile` |
| Schedules | `GET /api/v1/schedule/getschedule`<br/>`POST /api/v1/schedule`<br/>`PATCH /api/v1/schedule/:id`<br/>`DELETE /api/v1/schedule/:id` |
| Bookings and payments | `POST /api/v1/booking` **(Bearer JWT)**<br/>`GET /api/v1/booking/my` **(Bearer JWT)** (client appends legacy `?patientId=`, ignored when a token is present)<br/>`GET /api/v1/booking/:id` **(Bearer JWT)**<br/>`GET /api/v1/booking/slots?scheduleId=...&appointmentDate=...` (public legacy lookup used by the booking modal)<br/>`GET /api/slots?scheduleId=...&appointmentDate=...` **(Bearer JWT alias)**<br/>`POST /api/v1/booking/:id/checkout` **(Bearer JWT)**<br/>`POST /api/v1/booking/:id/verify-payment` (`x-internal-secret` when configured)<br/>`GET /api/v1/payment/my` **(Bearer JWT)** |
| Verification | `POST /api/v1/verification/doctor`<br/>`POST /api/v1/verification/clinic`<br/>`GET /api/v1/verification/status` |
| Admin | `GET /api/v1/admin/overview`<br/>`GET /api/v1/admin/users`<br/>`PATCH /api/v1/admin/users/:id/role`<br/>`PATCH /api/v1/admin/users/:id/status`<br/>`GET /api/v1/admin/verifications`<br/>`PATCH /api/v1/admin/verifications`<br/>`GET /api/v1/admin/transactions` — all require **Bearer JWT with `role: "admin"`** (`401` unauthenticated, `403` non-admin) |
| Analytics | `GET /api/analytics/operator` — MongoDB aggregation for total revenue, monthly appointment volume, and average doctor ratings (public) |
| AI and uploads | `POST /api/v1/ai/chat`<br/>`POST /api/v1/upload/image` |

Protected endpoints marked **Bearer JWT** expect `Authorization: Bearer <jwt>`; the client gets the token from `POST /api/token` in the browser (`authFetch`) or signs it on the server (`serverAuthFetch`).

**Integration expectations**

- **Matching JWT secret** — `JWT_SECRET` must be identical in the client and API `.env` files because the client signs HS256 tokens that the API verifies. `JWT_EXPIRES_IN` should also match if you want consistent expiry reporting. A mismatch causes protected requests to fail with `401`.
- **CORS** — The API should allow the client origin via CORS (`FRONTEND_URL` on the API side) with credentials and the `Authorization` header, because browser requests include cookies for `/api/token` and send Bearer tokens to the API.
- **Shared validation** — Both services should point to the same MongoDB database (`HealthHelp`), and the API enforces the booking/slot/admin rules even when called directly.
- **Payment verification secret** — If the API validates `INTERNAL_API_SECRET`, set the same value in both `.env` files so server-to-server `verify-payment` calls succeed.
- **Ports** — The API's `server.ts` defaults to port `3000` unless `PORT` is set. Use `PORT=5000` (or update `NEXT_PUBLIC_API_URL`) to avoid colliding with Next.js.

---

## Deployment

The frontend is designed to deploy cleanly to **Vercel** (or any Node.js host that supports Next.js 16).

1. **Deploy the companion API first** and note its public HTTPS URL. Ensure its MongoDB connection, `FRONTEND_URL`, `BETTER_AUTH_URL`, AI keys, ImgBB key, `JWT_SECRET` (and optional `JWT_EXPIRES_IN`), and any shared `INTERNAL_API_SECRET` are configured.
2. **Create the frontend deployment** with:
   - Build command: `npm run build`
   - Start command: `npm run start` (handled automatically by Vercel)
   - Node.js `20.9+`
3. **Set environment variables** in the hosting project settings: all required variables from [Environment Variables](#environment-variables). Set `NEXT_PUBLIC_API_URL` to the deployed API URL, `BETTER_AUTH_URL` to the deployed frontend URL, and set `JWT_SECRET` to the **same long random value** as the API deployment.
4. **Update auth and OAuth URLs**:
   - Add `https://<your-frontend-domain>/api/auth/callback/google` to the Google OAuth authorized redirect URIs.
   - Ensure the companion API's `FRONTEND_URL` matches the deployed frontend origin for CORS.
5. **Configure Stripe**:
   - Add a webhook endpoint at `https://<your-frontend-domain>/api/stripe/webhook` for `checkout.session.completed`.
   - Set its signing secret as `STRIPE_WEBHOOK_SECRET` in the frontend deployment.
   - Replace test keys with live keys when ready.
6. **Remote images**: `next.config.ts` allows remote images from `https://i.ibb.co` only. Add any additional image hosts to `images.remotePatterns` before using them with `next/image`.
7. **Redeploy after changing `NEXT_PUBLIC_*` variables**, since they are embedded at build time.

---

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Homepage specialties, top doctors, or the AI assistant fail to load | Confirm the companion API is running at `NEXT_PUBLIC_API_URL` (default `http://localhost:5000`). Remember the API defaults to port `3000` unless `PORT=5000` is set, and CORS must allow the client origin. |
| Sign-in works but a dashboard redirects to `/unauth` | The signed-in account's `role` does not match the portal. Check the `user` document in MongoDB (`patient`, `doctor`, or `admin`) and sign in again. |
| Google sign-in shows "unavailable" | Both `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` must be set. Verify the authorized redirect URI is exactly `<origin>/api/auth/callback/google` and that `BETTER_AUTH_URL` matches the origin. |
| Payment succeeds on Stripe but the booking stays unpaid | Check `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and the Stripe CLI/dashboard webhook forwarding. Verify the companion API's `verify-payment` endpoint is reachable and any `INTERNAL_API_SECRET` matches. |
| Protected API calls return `401` (bookings, payments, slots) | Confirm you are signed in so `POST /api/token` succeeds, `JWT_SECRET` is identical in the client and API `.env` files, and the token has not expired (`JWT_EXPIRES_IN`). `authFetch` refreshes once on `401`; a secret mismatch makes every retry fail. Restart both dev servers after editing `.env`. |
| Admin pages or actions return `403` | The signed-in user's role is not `"admin"` (or the cached token was issued before a role change). Sign in with an admin account, or sign out and back in so `/api/token` mints a token with the current role. |
| Booking fails with `409` "This time slot is already booked for this doctor" | Another **confirmed** booking exists for the same doctor, date, and start time. Choose a different date or time slot in the booking modal. |
| `GET /api/v1/doctor/search` returns `400` | Check that `minFee` and `maxFee` are numbers with `minFee <= maxFee` and that `page`/`limit` are positive integers (`limit` is capped at `50`). |
| Public catalog or homepage data is empty | Ensure MongoDB env variables point to the database used by the API and that the database has `specialties`, `doctor`/doctor records, and related data. Run `npm run seed:catalog` to insert sample catalog records. |
| Remote doctor avatars or uploads do not render | Check that the image URL is on `i.ibb.co` or add its host to `next.config.ts`. Local seed portraits are served from `/doctors/*` in `public/`. |
| Type errors or stale Next.js types | Run `npm run typecheck`. If Next.js generated route types look stale, run `npm run build` or restart `npm run dev`. |

---

## Current Limitations

These items are scaffolded or UI-only and still need backend or configuration work:

- Password reset ("Forgot password?") is not connected yet, and email verification is not configured.
- Patient-side cancellation in `/patient/appointments` currently updates local view state only; it is not persisted through an API yet.
- Some actions in `/admin/doctors` (verification decision, specialist badge, account status) are local UI handlers waiting on dedicated backend endpoints. Persisted verification decisions are available in `/admin/verifications`.
- The contact ticket panel expects an `/api/contact` route that is not present in this repository yet.
- Stripe is the only active payment provider; SSLCommerz is marked "Coming Soon".
- Typed sample/mock fixtures remain under `data/{admin,doctor,patient}/*.mock.ts` for reference; live screens read from MongoDB or the companion API.
- **JWT tokens are stateless.** Sign-out clears the in-memory cached token in the client, but an already-issued token remains valid at the companion API until `exp`. Role changes and account suspensions take effect for the client only after a new token is obtained (`401` refresh or sign-out/sign-in).
- **Compound doctor search lives in the companion API** (`/api/v1/doctor/search`); the current `/specialists` pages read MongoDB directly and filter/search through existing catalog helpers rather than calling that endpoint.
- **`/api/v1/doctor/profile`, schedule writes, and verification routes** are still public on the API and do not derive the caller identity from a JWT; the client sends the existing IDs/fields for those operations.

---

## Contributing

1. Create a feature branch from `main`.
2. Keep changes focused and follow the existing component, styling, and data-access patterns.
3. Reuse shared components from `components/` and helpers from `lib/` where possible.
4. Test both light and dark themes for any visual change.
5. Run the checks before opening a pull request:

```bash
npm run typecheck
npm run build
npm run lint
npm run format
```

6. Never commit `.env` files, API keys, or other secrets.
7. Open a pull request describing the change, screenshots for UI updates, and any backend or environment requirements.

---

## License

No license file has been added to this repository yet. Until a license is specified, the code is intended for the HealthHelp project and its authorized contributors; please contact the repository owner before reusing or distributing it.

<p align="center"><strong>HealthHelp</strong> — Your Health, Our Priority.</p>
