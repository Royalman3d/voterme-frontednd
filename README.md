# VoterMe Frontend (`frontend/`)

Primary web application for **VoterMe**, built with **Next.js 16.4.6** (App Router + Turbopack), **React 19.3**, **TypeScript**, **Tailwind CSS v4**, **TanStack Query v5**, **Axios**, **Zod v4**, **Motion**, **Phosphor Icons**, and **SheetJS (`xlsx`)**.

> [!IMPORTANT]
> Read [AGENTS.md](AGENTS.md) before modifying Next.js code — Next.js 16 has breaking changes from older versions. Check `node_modules/next/dist/docs/` when touching routing, caching, or config APIs.

> **New to code?** Read [The Web App in Plain English](#the-web-app-in-plain-english) below or the full non-technical overview in [../README.md](../README.md).
> **Engineer?** Everything below documents every verified route, API hook, Zod schema, state machine, component, build blocker, bug, and UX/accessibility finding in `frontend/`.

---

## Contents

- [The Web App in Plain English](#the-web-app-in-plain-english)
- [Repository Layout](#repository-layout)
- [Technology Stack & Config](#technology-stack--config)
- [Environment Variables & Commands](#environment-variables--commands)
- [Design System & App Shell](#design-system--app-shell)
- [Complete Route Map (14 Routes)](#complete-route-map-14-routes)
- [Feature Deep-Dives](#feature-deep-dives)
  - [Lander (`/lander`)](#lander-lander)
  - [Authentication & Password Recovery (`/auth/*`)](#authentication--password-recovery-auth)
  - [Public Polls Feed (`/polls`)](#public-polls-feed-polls)
  - [Private Ballot Flow (`/polls/[pollId]/private`)](#private-ballot-flow-pollspollidprivate)
  - [Creator Dashboard (`/dashboard/*`)](#creator-dashboard-dashboard)
- [API Layer & Query Cache (`api/`)](#api-layer--query-cache-api)
- [Shared Components, `lib/` & `styles/`](#shared-components-lib--styles)
- [Build Blockers, Bugs & Contract Mismatches](#build-blockers-bugs--contract-mismatches)
- [Accessibility, UX Gaps & Dead Code](#accessibility-ux-gaps--dead-code)

---

## The Web App in Plain English

This folder contains everything you actually see and click in the browser:

- **Welcome Page (`/lander`):** Introduces VoterMe, explains the 4-step method, and lets visitors try a **live** demo poll right on the page.
- **Account Pages (`/auth/*`):** Clean sign-in, sign-up (with email confirmation message and optional Google button), and a 3-step password recovery flow.
- **Public Voting Feed (`/polls`):** A full-screen vertical feed (like swiping through cards) where anyone can filter by topic and vote. Polls that require an account gently blur the choices and ask you to sign in first.
- **Secret Private Ballot (`/polls/[id]/private`):** A quiet, unindexed ballot page for invited voters. You unlock it with your ID and passkey code, double-check your choice before confirming, and get a receipt you can copy.
- **Creator Dashboard (`/dashboard`):** Your control room for creating and editing polls (with a live card preview while you type), uploading cover photos, adding invited voters by hand or from Excel/CSV, copying invite links, checking turnout, and updating your profile.

It is designed around **forest green and warm off-white paper tones**, clear typography, keyboard navigation, and honest feedback—if your internet drops mid-vote, the app tells you the outcome is uncertain instead of guessing.

---

## Repository Layout

```text
frontend/
├── AGENTS.md                        # Next.js 16 breaking-changes notice
├── eslint.config.mjs                # Flat ESLint 9 config (core-web-vitals + typescript)
├── next.config.ts                   # cacheComponents, partialPrefetching, Turbopack CSS, image hosts
├── package.json                     # Dependencies & scripts
├── tsconfig.json                    # Strict TS, `@/*` -> `./*`
├── README.md                        # This handbook
├── api/
│   ├── client.ts                    # Axios instance (`withCredentials: true`, error normalizer)
│   ├── queryKeys.ts                 # Centralized TanStack Query keys
│   ├── response.ts                  # `parseNoContent`, `parseApiError`, FastAPI issue schemas
│   ├── auth/                        # hooks.ts, recovery.ts, routes.ts, types.ts
│   ├── poll/                        # error.ts, feed.ts, hooks.ts, privateBallot.ts, routes.ts, types.ts
│   ├── uploads/                     # hooks.ts, routes.ts, types.ts
│   ├── user/                        # hooks.ts, routes.ts, types.ts
│   └── votes/                       # hooks.ts, routes.ts, types.ts
├── app/
│   ├── globals.css                  # Tailwind v4 `@theme` tokens & base accessibility rules
│   ├── layout.tsx                   # Fonts (`Bricolage_Grotesque`, `Ubuntu_Sans`), `<Providers>`
│   ├── page.tsx                     # Client splash redirecting to /dashboard or /lander
│   ├── providers.tsx                # `QueryClientProvider` (default QueryClient options)
│   ├── auth/                        # sign-in/, sign-up/, forgot-password/
│   ├── lander/                      # page.tsx + _sections/* (8 sections)
│   ├── polls/                       # layout.tsx, page.tsx, _components/*, [pollId]/private/*
│   └── dashboard/                   # layout.tsx, page.tsx, analytics/, polls/, settings/, _ui/*
├── components/
│   ├── auth/                        # AuthBrand, FormField, GoogleButton, GoogleIcon (unused), PasswordField
│   ├── dashboard/                   # StatCard, forms/DeletePollAction, lists/PollRow, modals/PollModal + poll-editor/*
│   ├── skeletons/                   # DashboardSkeleton (unused), PollCardSkeleton, PollDetailSkeleton
│   └── ui/                          # Avatar, Eyebrow (unused), Field, FingerprintMark (unused), OffsetButton, Section, Toggle, Wordmark
├── lib/
│   ├── data.poll.ts                 # POLL_CATEGORIES, MAX_IMAGE_BYTES (4 MB), ALLOWED_IMAGE_TYPES
│   ├── pollStatus.ts                # `effectiveStatus` & `withStatus` schedule engine
│   ├── types.ts                     # STATUS_LABEL & STATUS_STYLE
│   ├── usePollClock.ts              # Live schedule-boundary timer hook
│   └── helpers/                     # error.ts, service.ts
├── public/                          # 6974923_4448.jpg, dbfallx.jpg, pawel-czerwinski-*.jpg, voteme.png
└── styles/
    ├── media.ts                     # HERO_IMAGE_URL, FALLBACK_IMAGE
    └── motion.ts                    # EASE cubic-bezier
```

---

## Technology Stack & Config

From [package.json](package.json) & [next.config.ts](next.config.ts):

- **Core:** `next@16.4.6`, `react@19.3.0`, `react-dom@19.3.0`, `typescript@^5`, `tailwindcss@4.3.3` (`@tailwindcss/turbopack`), `eslint@^9`
- **Data & validation:** `@tanstack/react-query@^5.108.7`, `axios@^1.22.0`, `zod@^4.6.7`
- **UI & tools:** `motion@^15.0.2`, `@phosphor-icons/react@^2.1.10`, `xlsx@^0.18.5`
- **Installed but unused:** `@reduxjs/toolkit`, `react-redux`, `react-hook-form`, `@hookform/resolvers`
- **`next.config.ts`:** Enables `cacheComponents: true`, `partialPrefetching: true`, Turbopack CSS rule for `@tailwindcss/turbopack`, and restricts `images.remotePatterns` to **only** `images.unsplash.com`, `media.istockphoto.com`, and `res.cloudinary.com`.

---

## Environment Variables & Commands

### `.env.local` (names only — never commit secrets)

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | Base API URL **without** `/v1` (e.g., `http://127.0.0.1:8000/api`). [api/client.ts](api/client.ts#L4) appends `/v1` with **no missing-env guard**. |
| `NEXT_PUBLIC_GOOGLE_AUTH_URL` | No | Optional `http(s)` Google OAuth redirect URL shown on `/auth/sign-up` only. |

### Scripts

```bash
npm install
npm run dev      # http://localhost:3000 (Turbopack)
npm run build    # Production build (currently blocked by 2 `framer-motion` imports — see below)
npm run start    # Serve production build
npm run lint     # ESLint 9
```

---

## Design System & App Shell

- **Fonts (`app/layout.tsx`):** `Bricolage_Grotesque` (`--font-bricolage` → `--font-display`) and `Ubuntu_Sans` (`--font-ubuntu` → `--font-sans`).
- **Palette & Tokens (`app/globals.css`):**
  - Forest greens: `--color-forest: #1a4d2e`, `--color-forest-deep: #193d28`, `--color-forestTint: #e8f0eb`
  - Surfaces & borders: `--color-app: #f3f5f0`, `--color-surface: #f8f9f6`, `--color-card: #ffffff`, `--color-line: #e7ebe3`
  - Text: `--color-ink: #26352a`, `--color-muted: #59685d`, `--color-soft: #667366`
  - Radius/motion: `--radius-card: 0.75rem`, `--shadow-card`, `--shadow-float`, `2px solid #21855a` focus-visible outline, global `prefers-reduced-motion: reduce` rule.
- **QueryClient (`app/providers.tsx`):** Instantiates bare `new QueryClient()` (TanStack Query v5 defaults apply: `staleTime: 0`, `gcTime: 5m`, `retry: 3`, `refetchOnWindowFocus: true`).
- **Splash Redirect (`app/page.tsx`):** Client component running `useMe()` and calling `router.replace(id ? "/dashboard" : "/lander")` once resolved.

---

## Complete Route Map (14 Routes)

| Route | Entry File | Rendering / Gate | Purpose |
|---|---|---|---|
| `/` | `app/page.tsx` | Client | `useMe()` splash → `/dashboard` or `/lander` |
| `/lander` | `app/lander/page.tsx` | Server + Suspense | Marketing page + live demo poll |
| `/auth/sign-in` | `app/auth/sign-in/page.tsx` | Client | Email/password sign-in |
| `/auth/sign-up` | `app/auth/sign-up/page.tsx` | Client | Registration, `202` email confirmation, optional Google OAuth |
| `/auth/forgot-password` | `app/auth/forgot-password/page.tsx` | Client | 3-stage OTP password recovery |
| `/polls` | `app/polls/page.tsx` | Server + Suspense | Public vertical snap-scroll feed (SSR seed + `?id=` priority) |
| `/polls/[pollId]/private` | `app/polls/[pollId]/private/page.tsx` | Server + Suspense | Passkey ballot (`noindex`, `no-referrer`, reads `?idfx=`) |
| `/dashboard` | `app/dashboard/page.tsx` | `DashboardAuthGate` | Overview stats, tabs, latest 5 polls (first 100) |
| `/dashboard/analytics` | `app/dashboard/analytics/page.tsx` | `DashboardAuthGate` | Text counts by status/access/anonymity (first 100) |
| `/dashboard/polls` | `app/dashboard/polls/page.tsx` | `DashboardAuthGate` | Searchable, tabbed poll list (first 100) |
| `/dashboard/polls/new` | `app/dashboard/polls/new/page.tsx` | `DashboardAuthGate` | `PollsList` with `PollModal` open in create mode |
| `/dashboard/polls/[pollId]` | `app/dashboard/polls/[pollId]/page.tsx` | `DashboardAuthGate` + owner check | `#overview` results & `#voter-roll` tabs |
| `/dashboard/polls/[pollId]/roll` | `app/dashboard/polls/[pollId]/roll/page.tsx` | Server redirect | Validates digits → redirects to `#voter-roll` |
| `/dashboard/settings` | `app/dashboard/settings/page.tsx` | `DashboardAuthGate` | Profile & avatar editor |

> All dashboard routes inherit `app/dashboard/layout.tsx`, which sets `robots: { index: false, follow: false }` and wraps `<DashboardLayout>` in `<Suspense>`.

---

## Feature Deep-Dives

### Lander (`/lander`)

Eight sections under `app/lander/_sections/`:
1. **`Header`** — Scroll-reactive bar (`useSyncExternalStore`, switches at `scrollY > 24`). Desktop nav always shows `"Sign in"` even when authenticated; mobile menu (`role="dialog"`, focus trap, Escape close, body scroll lock) calls `useMyProfile()` to hide `"Sign in"` for authenticated users.
2. **`Hero`** — Full-viewport banner (`/6974923_4448.jpg`), CTAs to `/dashboard/polls/new` and `#demo`.
3. **`BallotExamples`** — 3 static cards (Campus, Work, Community).
4. **`Manifesto`** — Scroll-reveal editorial band.
5. **`Method`** (`#method`) — 4 numbered steps.
6. **`LiveDemo`** (`#demo`, wrapped in `<Suspense>`) — Loads `useDefaultPoll()` (`GET /polls/default`, `staleTime: Infinity`). If anonymous, mounts a **real** `<PollBallot shouldCheckVote />`; if identified, links to `/polls?id=${poll.id}`.
7. **`CTABand`** — Scroll-driven glow CTA to `/dashboard/polls/new`.
8. **`Footer`** — Uses plain `<a>` links (`#method`, `#demo`, `/polls`).

### Authentication & Password Recovery (`/auth/*`)

All three pages pair `<AuthBrand />` (desktop left aside) with a form panel:
- **Sign In (`sign-in/`):** `SignInSchema` (`identifier`, `password`), redirects to `/dashboard` on session. Generic error message for `400/401/403` via `extractMessageSignIn`. **No Google button.**
- **Sign Up (`sign-up/`):** `SignupFormSchema` (`username`, optional `full_name`, `email`, `password`, `confirmPassword`). Shows Google button only if `NEXT_PUBLIC_GOOGLE_AUTH_URL` is valid `http(s)`. Handles `202` (`"Check your email"` screen) and `201` (redirect to `/dashboard`).
- **Forgot Password (`forgot-password/`):** 3-stage state machine (`"email"` → `"reset"` → `"done"`). Stage `"reset"` strips non-digits from the recovery code (`/[^0-9]/g`, no length cap), validates password (`8..72` chars and `≤72` UTF-8 bytes), calls `POST /auth/reset-password`, then runs `queryClient.clear()`.

### Public Polls Feed (`/polls`)

- **SSR Seed (`app/polls/page.tsx`):** Parses `?id=` via `parsePriorityId`, runs `Promise.all([fetchFeedPage(), fetchPriorityPoll(priorityId)])` on the server (cookies not forwarded — safe for public polls), hands `initialPage` & `initialPinned` to `<PollsFeed>`.
- **`PollsFeed.tsx`:** Uses `useInfiniteQuery(["public-polls-feed"])` (`PAGE_SIZE = 4`) and `useQuery(["public-poll-priority", priorityId])` (`staleTime: 60s`). Client-side category filter stops auto-scanning if a fetched page yields zero matching polls. `IntersectionObserver` tracks the tallest intersecting card so only `current` and `current + 1` pass `shouldCheckVote={true}`. Supports `ArrowDown`/`PageDown`/`ArrowUp`/`PageUp` (when `scrollRef` has focus) + floating Prev/Next buttons.
- **Schedule Clock (`lib/usePollClock.ts` + `lib/pollStatus.ts`):** Wakes at the earliest future `opens_at`/`closes_at` boundary (clamped to 32-bit `setTimeout` max `2147483647` ms) and on window `focus`.
- **Identified Poll Gate (`IdentifiedPollCard.tsx`):** Non-anonymous polls render a blurred inert preview and overlay until `useMe()` confirms authentication, then mount `<PollBallot key={viewerKey} />`.
- **Optimistic Voting & Reconciliation (`usePollBallot.ts`):**

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Sending: cast() [stores frozen +1 projection if public counts complete]
    Sending --> Confirmed: 201 VoteResponse
    Sending --> Uncertain: network error / 5xx [drops +1 projection]
    Uncertain --> Reconciling: auto check.refetch() (up to 2 tries)
    Reconciling --> Confirmed: decodeCheck() -> voted: true (optionId: null)
    Reconciling --> Rejected: decodeCheck() -> voted: false
    Reconciling --> Uncertain: still unknown ("Check again" button)
```

Local receipts are stored under `["browse-feed-receipt", poll.id]` (anonymous) or `["browse-feed-receipt", poll.id, viewerKey]` (identified) with `staleTime: Infinity`. Because backend check RPCs don't return the chosen option, `decodeCheck()` always yields `optionId: null`.

### Private Ballot Flow (`/polls/[pollId]/private`)

- **Privacy metadata (`page.tsx`):** `robots: { index: false, follow: false }`, `referrer: "no-referrer"`. Pre-fills identifier from `?idfx=`.
- **Stages:** `UnlockStage` (toggleable code visibility with `aria-pressed`, `autoComplete="off"`, `submitting` ref guard) → dynamically imported `BallotStage` (`ssr: false`).
- **Time guard (`ballotTime.ts`):** Local countdown wakes every ≤60s while open. Unavailable states (`scheduled`, `closed`, `unavailable`) render `PrivateNotice` with formatted dates.
- **Two-step confirmation:** `"Review vote"` → inline `"Confirm your choice"` card → `"Confirm vote"`. On `voteOutcomeUncertain`, locks ballot (`uncertain = true`) with instructions to contact the organiser.
- **Receipt (`VoteReceipt.tsx`):** `aria-live="polite"`; displays chosen option, timestamp with seconds, passkey reference (`"Not included"` when anonymous), and `"Copy receipt"` button. **In-memory only** — refreshing clears the receipt.

### Creator Dashboard (`/dashboard/*`)

- **Auth State Machine (`DashboardLayout.tsx`):** Drives `DashboardAuthGate` from `useMyProfile()` + `useLogout()` → `"checking" | "authenticated" | "signed-out" | "error"`. Redirects to `/auth/sign-in` on `401` or logout. Mobile drawer (`min(88vw, 300px)`) locks body scroll and handles `Escape`.
- **Overview / PollsList / Analytics:** All call `useMyPolls({ limit: 100 })` with no pagination or server sort. `TABS = ["All", "Live", "Draft", "Closed"]` (`scheduled` & `archived` appear only under `"All"`). `Analytics` shows text counts only (no charts or vote totals).
- **PollDetail (`_ui/PollDetail/`):** Validates numeric ID, checks `me.id === poll.creator_id`, syncs `#overview` and `#voter-roll` (private only) tabs to URL hash (`useSyncExternalStore` + `ArrowLeft`/`ArrowRight`). Sticky `PollSidebar` shows turnout, metadata, and `"Copy ballot URL"` (`window.prompt` fallback). `OverviewTab` highlights tied leaders and animates bars *(currently imports missing `framer-motion`)*. `VoterRollTab` filters by status pills (`all`, `voted`, `active`, `pending`, `blocked`) and copies `?idfx=` invite links (without code).
- **AddParticipantsModal (`invitations.ts`):**
  - Manual dynamic rows or drag-and-drop/file upload (`.csv`, `.xlsx`, `.xls`).
  - Dynamic `import("xlsx")` reads first sheet with `{ defval: "", raw: false }` (preserves leading zeros); requires `identifier` header, optional `code`. Case-insensitively deduplicates rows; previews first 50 rows.
  - Neutralizes CSV formula injection (`=`, `+`, `@`, `-`, `\t`, `\r` prefixed with `'`) in downloaded `voter-codes.csv`. Offers TSV copy (`identifier\tcode`).
- **Settings (`ProfileForm.tsx`):** Edits `full_name` and `username`; uploads JPEG/PNG/WebP avatar (`≤4 MB`) via `useSetAvatar()` and syncs both `user.me` and `auth.me` caches.
- **Poll Editor (`components/dashboard/modals/PollModal.tsx` & `poll-editor/*`):**
  - Two-column desktop modal with live `Preview`; native `<dialog>`.
  - **Create** hardcodes `status: "open"`. **Edit** locks `options`, `private`, `anonymous`, and already-set `opens_at`, sending only changed fields via `patchFor()`.
  - **Session-scoped cover upload safety:** Tracks uploaded IDs in `stagedIds`, saved/potentially-committed IDs in `protectedIds` (adds on `uncertain` save errors so close/retry never deletes a cover that may have committed server-side!). Offers `"Leave without cleanup"` if close deletion fails.

---

## API Layer & Query Cache (`api/`)

- **`api/client.ts`:** `API_URL = `${process.env.NEXT_PUBLIC_API_URL}/v1``; Axios instance with `withCredentials: true`; response interceptor normalizes errors with `parseApiError`.
- **`api/response.ts`:** `parseNoContent` (asserts `204` + empty body), `parseApiError` (joins FastAPI validation `msg` values with `"; "`, strips `input`/`ctx`).
- **`api/queryKeys.ts`:** `auth.{me,visit}`, `polls.{all,list,detail,my,byCreator,filtered}`, `user.{all,me}`, `votes.{all,check,roll,vote}`. *(Out-of-band keys used outside `queryKeys`: `["public-polls-feed"]`, `["public-poll-priority", id]`, `["browse-feed-receipt", pollId, viewerKey?]`.)*

| Module | Functions (HTTP Method & Path) | Hooks & Cache Behavior |
|---|---|---|
| `api/auth/` | `visit` (`GET /auth`), `login` (`POST /auth/login`), `signup` (`POST /auth/sign-up`, `201`/`202`), `logout` (`POST /auth/logout`, `204`), `me` (`GET /auth/me`), `checkUsername` (`GET /auth/check-username/:u`), `requestPasswordReset` (`POST /auth/forgot-password`), `resetPassword` (`POST /auth/reset-password`, `204`) | `useMe` (`staleTime: 15m`, `gcTime: 60m`, `retry: false`), `useVisit` *(unused)*, `useLogin`/`useSignup` (call `setAuthenticatedUser`), `useLogout` (`qc.clear()`) |
| `api/poll/` | `myPolls` (`GET /polls/me`), `byCreator` (`GET /polls/creator/:id`), `list` (`GET /polls` — drops `status`), `get` (`GET /polls/:id`), `getFiltered` (`GET /polls/filter`), `getDefault` (`GET /polls/default`), `create` (`POST /polls`), `update` (`PATCH /polls/:id`), `remove` (`DELETE /polls/:id`, `204`), `updateStatus` (`PATCH /polls/:id`), `getPrivatePoll` (`POST /polls/private/:id/access`) | `usePolls`/`usePoll` (`staleTime: 30s`), `useDefaultPoll` (`staleTime: Infinity`), `useCreatePoll`/`useUpdatePoll` (invalidate `polls.all`), `useDeletePoll` (optimistic remove + rollback), `useMyPolls`, unused: `useGetPrivatePoll`, `usePollsByCreator`, `useUpdatePollStatus`, `useFilteredPolls` |
| `api/uploads/` | `upload` (`POST /utility/uploads`), `delete` (`DELETE /utility/uploads/:segments`) | `useUploadImage`, `useDeleteImage` (no cache effects) |
| `api/user/` | `getProfile` (`GET /users/me`), `updateProfile` (`PATCH /users/me`), `getByUsername` (`GET /users/by-username/:u`, unused), `setAvatar` (`POST /users/me/set-avatar`) | `useMyProfile` (`staleTime: 60s`, `retry: false`), `useUpdateProfile`/`useSetAvatar` (call `syncProfile` updating `user.me` & `auth.me.profile`) |
| `api/votes/` | `vote` (`POST /polls/:id/vote` — **runtime assertion** that `Boolean(idfx) === (votes === null)`), `results` (`GET /polls/:id/vote`, unhooked), `check` (`GET /polls/:id/check`), `getPrivateRegistrar`/`addPrivateRegistrar`/`deletePrivateRegistrar` (`GET/POST/DELETE /polls/private/:id/{registrar,register}`) | `useCheckVote` (`staleTime: 30s`, `retry: false`), `useVoteOption` (`retry: false`, invalidates `polls.detail`/`all`, seeds `votes.check`), `useVoterRoll`, `useRegisterVoter`, `useDeleteVoterRoll` *(unused)* |

---

## Shared Components, `lib/` & `styles/`

- **`components/auth/`:** `AuthBrand`, `FormField`, `PasswordField`, `GoogleButton`, `GoogleIcon` *(unused)*.
- **`components/dashboard/`:** `StatCard` (default `Stat`), `forms/DeletePollAction` (accessible `<dialog role="alertdialog">`), `lists/PollRow` (portaled kebab menu with auto-flip), `modals/PollModal` + `poll-editor/{Basics,Cover,Question,Options,Rules,Schedule,Preview,model.ts,usePollEditor.ts}`.
- **`components/skeletons/`:** `PollCardSkeleton`, `PollDetailSkeleton`, `DashboardSkeleton` *(unused)*.
- **`components/ui/`:** `Avatar`, `Field`, `OffsetButton` (hardcoded `type="button"`), `Section`, `Toggle`, `Wordmark`, `Eyebrow` *(unused)*, `FingerprintMark` *(unused)*.
- **`lib/`:** `data.poll.ts` (9 categories + `"All"`, `MAX_IMAGE_BYTES = 4 MB`, `ALLOWED_IMAGE_TYPES`, unused `DEFAULT_THUMB`), `pollStatus.ts`, `usePollClock.ts`, `types.ts`, `helpers/error.ts`, `helpers/service.ts` (unused `toLocalInput`/`fromLocalInput`).
- **`styles/`:** `media.ts` (`HERO_IMAGE_URL`, `FALLBACK_IMAGE`), `motion.ts` (`EASE`).

---

## Build Blockers, Bugs & Contract Mismatches

### Build Blockers (P0)
1. **Missing `framer-motion` dependency:** `package.json` installs `"motion": "^15.0.2"`, not `framer-motion`, but two files import `"framer-motion"`:
   - [app/dashboard/_ui/PollDetail/tabs/Overview.tsx](app/dashboard/_ui/PollDetail/tabs/Overview.tsx#L7)
   - [app/dashboard/_ui/Settings/index.tsx](app/dashboard/_ui/Settings/index.tsx#L4)

### Functional Bugs
2. **`PollsFeed` never invalidated after voting** (`app/polls/_components/PollsFeed.tsx:26,40` vs `api/votes/hooks.ts:24-28`).
3. **Anonymous vote receipt survives login/user switch** (`api/auth/hooks.ts:15-18` does not clear `["browse-feed-receipt", ...]`).
4. **Runtime `ZodError` trap in `useUpdatePoll`** (`api/poll/hooks.ts:54-56`, `api/poll/types.ts:130-153`): `PollUpdate` allows `null` on required fields and `options`, while `PollUpdateWireSchema` rejects `null` and strips `options`.
5. **`AddParticipantsModal.tsx:125,222` blank code badge:** stores `""`, so `?? "auto"` displays an empty badge instead of `"auto"`.
6. **`PollDetail/index.tsx:66,92-93` missing `useMe()` `isError` check:** shows false access-denied message if `/auth/me` fails.
7. **`ProfileForm.tsx:48-51` missing length validation:** 1–2 char username throws client `ZodError` surfaced as generic failure.
8. **`next.config.ts` image host allowlist vs `PollBanner.tsx`/`Avatar.tsx`:** non-allowlisted remote URLs crash `next/image` (no `unoptimized`, unlike `Cover.tsx`).
9. **`GoogleButton.tsx:20`:** unsized inline `<svg viewBox="0 0 128 128">` renders oversized if Google OAuth is enabled.
10. **`api/client.ts:4`:** missing `NEXT_PUBLIC_API_URL` guard yields `"undefined/v1"`.
11. **`VoterRoll.tsx:118-137`:** summary strip omits `pending` count.
12. **`AddParticipantsModal.tsx:444`:** shows raw Axios `error.message` instead of backend `detail`.
13. **`LivePollCard.tsx` / `useDefaultPoll`:** `staleTime: Infinity` and no `usePollClock`.
14. **`PasswordField.tsx:31-33`:** unfocused border missing `border-stone-300`.
15. **`ForgotPasswordPage.tsx:194-224`:** recovery code label/input/error are direct `<fieldset className="space-y-5">` children (extra spacing).
16. **Bottom-of-file imports** in `PollsFeed.tsx:325-326` and `BallotStage.tsx:402-403`.
17. **Duplicate `toLocal`/`fromLocal`** (`poll-editor/model.ts` vs `lib/helpers/service.ts`) and overlapping `errorMessage`/`getErrorMessage`.

### Contract & Copy Mismatches
- **Upload limit:** `MAX_IMAGE_BYTES = 4 MB` vs backend `5 MB` vs `ProfileForm.tsx:152` & `dashboard/_ui/error.ts:16` saying `5 MB`.
- **Username regex:** `SignupFormSchema` (`/^[a-zA-Z0-9_]{3,24}$/`) stricter than backend (`/^[a-z0-9_.-]{3,50}$/`).
- **Password max:** `SignupFormSchema` has no max; backend signup caps `128`; reset caps `72` chars/bytes.
- **`z.email().trim().min(1)` ordering** in `SignupFormSchema` & `SignInSchema` (compare `recovery.ts` which trims before validating and lowercases).
- **`VoterRoll.tsx:179-183`:** stale copy referencing a separate Voter Roll workspace; `Sidebar.tsx:163-176` has two buttons pointing to the same `#voter-roll` tab.
- **`AddParticipantsModal.tsx:364`:** dropzone copy omits `.xls` though picker accepts it.
- **`OverviewTab` (`PollDetail/tabs/Overview.tsx:72`):** recomputes `Math.round` instead of `optionPercentage()`.
- **`tabs.ts:12`:** comment omits `scheduled`; `Analytics` uses `ShieldWarningIcon`.
- **`style.ts:53-55`:** `VOTER_STATUS_BADGE.active` pairs green border/text with `bg-orange-100`.
- **Method/Wordmark:** `strokeWidth` prop has no effect on Phosphor icons (use `weight`).

---

## Accessibility, UX Gaps & Dead Code

### Accessibility & UX Gaps
- No Draft creation, status transition UI (`useUpdatePollStatus` unused), or voter removal UI (`useDeleteVoterRoll` unused); dashboard capped at 100 polls with no sort/pagination.
- `components/ui/Field.tsx:31`: error `<p>` lacks `id`, `role="alert"`, `aria-describedby`.
- `components/auth/PasswordField.tsx`: toggle button lacks `aria-pressed`.
- `AddParticipantsModal.tsx`: mode toggle lacks `aria-pressed`/tab roles; manual inputs lack labels; no backdrop click-to-close.
- `DashboardLayout.tsx`: mobile drawer lacks focus trap/restoration; uses `window.alert` on logout error; `Sidebar`/`VoterRoll` use `window.prompt` clipboard fallbacks.
- `PollBanner.tsx`: missing dark gradient scrim behind white overlay text.
- `PollDetail/index.tsx`: edit button nested inside `<h1>`; tab keyboard handler omits `Home`/`End`; `PollDetailSkeleton` lacks `role="status"`.
- `PollsFeed.tsx`: arrows work only when `scrollRef` itself has focus; `aria-valuenow={pct}` unrounded float; `app/polls/layout.tsx` outer `<Suspense>` uses bare `Loading...`.
- `Analytics.tsx` & `VoterRoll.tsx` & `dashboard/layout.tsx`: unstyled bare loading/error states.
- `HeaderBar.tsx`: desktop header always shows `"Sign in"` even when authenticated; `Footer.tsx` uses plain `<a>` instead of `<Link>`.
- `Toggle.tsx`: keeps `cursor-pointer` when disabled.
- `ballotTime.ts`: browser locale vs hardcoded `"en-GB"` elsewhere.
- `MobileMenuContent.tsx:95`: calls `useMyProfile()` instead of `useMe()`.
- `SignIn.tsx`: lacks Google OAuth button present on `SignUp.tsx`.
- `invitations.ts`: `xlsx` parse has no file-size or row-count cap.

### Dead / Unused Code & Exports
- **Components:** `components/auth/GoogleIcon.tsx`, `components/skeletons/DashboardSkeleton.tsx`, `components/ui/Eyebrow.tsx`, `components/ui/FingerprintMark.tsx`.
- **API layer:** `queryKeys.me`, `queryKeys.votes.vote`, `useVisit`, `authApi.checkUsername`, `TokenResponse`, `useGetPrivatePoll`, `usePollsByCreator`, `useFilteredPolls`, `useUpdatePollStatus`, `CheckedOption`, `userApi.getByUsername`, `votesApi.results`, `useDeleteVoterRoll`.
- **Helpers & assets:** `DEFAULT_THUMB` (`lib/data.poll.ts`), `toLocalInput`/`fromLocalInput` (`lib/helpers/service.ts`), unused `@keyframes shine` (`app/lander/page.tsx:15-18`), redundant `if (!open) return null;` (`AddParticipantsModal.tsx:80`), duplicate wrap classes (`PollDetail/tabs/Overview.tsx:96`).
- **Debug logs / TODOs:** None found across `frontend/`.
