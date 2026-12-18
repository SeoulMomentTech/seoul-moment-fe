# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## App Overview

`@seoul-moment/web` — Next.js 16 (App Router, Turbopack) multilingual e-commerce/content platform with i18n support (ko, en, zh-TW).

## Commands

```bash
pnpm dev:web              # Dev server (localhost:3000), auto-syncs i18n first
pnpm build:web            # Production build
pnpm lint:fix:web         # ESLint auto-fix
pnpm typecheck:web        # next typegen + tsc --noEmit (regenerates .next/types route types)

# Unit tests (Vitest)
cd apps/web
pnpm vitest run                    # All tests
pnpm vitest run src/path/to/file   # Single file

# E2E tests (Playwright)
pnpm test:web-e2e         # Headless
pnpm test:web-e2e:ui      # With UI

# i18n
pnpm i18n:sync            # Sync translations from Google Sheets

# Product option types
pnpm option:sync          # scripts/syncProductOptionTypes.js
```

## Architecture — FSD (Feature-Sliced Design)

Strict downward-only import hierarchy. **Never import from a higher layer.**

```
app/ → views/ → widgets/ → features/ → entities/ → shared/
```

- **app/** — Next.js App Router routes (`[locale]/` prefix for i18n), providers, global config
- **views/** — Page-level compositions (one per route)
- **widgets/** — Reusable blocks (Header, Footer)
- **features/** — User interaction modules (About, Cart, FindPassword, Home, Inquiry, Login, Mypage, News, Order, Payment, Product, Promotion, Search, Signup)
- **entities/** — Domain models (Article, Brand, Cart, Invoice, Logistics, Lookbook, Magazine, News, Order, Partner, Payment, Product, Shipping, User). Note: `magazine` and `megazine` dirs coexist — `megazine` is a legacy/typo slice, prefer `magazine`.
- **shared/** — Services, hooks, constants, UI re-exports

### Path Aliases

```
@/*         → src/*
@shared/*   → src/shared/*
@entities/* → src/entities/*
@features/* → src/features/*
@views/*    → src/views/*
@widgets/*  → src/widgets/*
```

## API Layer — ky

**Location**: `src/shared/services/`

- HTTP client: `ky` with base URL `NEXT_PUBLIC_API_BASE_URL` (fallback `https://api.seoulmoment.com.tw`), 10s timeout
- Auth: 401 → refresh via `user/auth/one-time-token` and retry once (see `.claude/references/api.md`)
- Response type: `CommonRes<T>` (`{ result: boolean; data: T }`)
- i18n: pass `languageCode` as query param — `beforeRequest` hook converts it to `Accept-Language` header automatically
- Errors: 500+ auto-reported to Sentry via `beforeError` hook
- Service files export typed arrow functions chaining `.json<CommonRes<T>>()`

### Query Hooks

**Location**: `src/shared/lib/hooks/query/`

Direct use of `@tanstack/react-query` hooks is **banned by ESLint**. Use wrappers:

| Wrapper              | Extra Option                |
| -------------------- | --------------------------- |
| `useAppQuery`        | `logOnError: boolean`       |
| `useAppMutation`     | `toastOnError: boolean`     |
| `useAppInfiniteQuery`| `logOnError: boolean`       |

On `toastOnError: true`, the global `MutationCache.onError` reads the
server-side `message` field from the ky error response body when
available, falling back to `err.message` otherwise.

## i18n — next-intl v4

- Proxy-based locale detection (`src/proxy.ts` — Next 16 renamed the Middleware convention to Proxy; uses next-intl `createMiddleware`)
- Messages in `src/i18n/messages/{locale}.json` — `next build` does not run `i18n:sync`, so a new key must be committed here or prerender fails with `MISSING_MESSAGE`
- Translations sync from Google Sheets via `scripts/syncLocaleFromSheet.js`
- Request interfaces extend `PublicLanguageCode` when locale-aware

### Reading the locale

`[locale]` is the only root dynamic segment, so read it with
`next/root-params` — `setRequestLocale` is not used anywhere:

```ts
import * as rootParams from "next/root-params";
const locale = await rootParams.locale();
```

`i18n/request.ts` does the same (next-intl's `requestLocale` is
request-scoped and blocks static rendering; it is legacy in next-intl v4).
Routes that also read a child segment (`[id]`, `[brandPromotionId]`) keep
`await params` — root-params only exposes root segments, so switching
those would add a second await, not remove one.

Root param getters are Server-Component-only: not in Client Components,
Server Actions, Route Handlers, or `unstable_cache`.

Both `params.locale` and `rootParams.locale()` are unvalidated `string`.
Narrow with `resolveLocale()` from `@/i18n/routing` instead of casting
`as LanguageType`.

### Page prop types

Use the globals `next typegen` writes to `.next/types/routes.d.ts` —
`PageProps<"/[locale]/product/[id]">`, `LayoutProps<"/[locale]">`,
`RouteContext<"/api/health">`. They need no import and their route
literal is checked against the real route tree, so a moved folder
fails typecheck. Do not hand-roll params types.

### Routing

Always import `useRouter`, `Link`, `redirect`, `usePathname` from
`@/i18n/navigation` — never from `next/navigation`. The localized
wrapper preserves the `[locale]` segment when navigating.

## State Management

- **Zustand** — client state (modals via `useModal`)
- **TanStack React Query v5** — server state (5min stale time)
- **nuqs** — URL search params state
- **overlay-kit** — overlay/modal management

## Key Dependencies

- `@sentry/nextjs` — error monitoring (instrumentation in `instrumentation.ts` / `instrumentation-client.ts`)
- `react-error-boundary` — error boundaries
- `date-fns` — date formatting
- `es-toolkit` — utility functions
- `react-hook-form` + `zod` — form validation
- `sonner` — toast notifications
- `lucide-react` — icons (exclusive, no other icon libraries)

## Shared UI Primitives

`src/shared/ui/` hosts web-only primitives shared across features.
Notable entries (kebab-case file names, named exports):

- `password-field.tsx` / `password-checklist.tsx` — password input with
  eye toggle and 5-rule live checklist (used by signup, find-password)
- `divider.tsx`, `chip.tsx`, `bottom-sheet.tsx`, `select.tsx`, ...

`src/shared/lib/hooks/usePasswordRules.ts` exports `PASSWORD_RULES`,
`PasswordRuleKey`, and the `usePasswordRules` hook used by both apps'
password flows.

## Gotchas

- **ESLint import order is strict.** The `import/order` plugin treats
  `@shared/*` and `@/*` as different groups; running `pnpm lint:fix:web`
  after refactors is the safest path. Linter will block commits via
  husky/lint-staged otherwise.
- **Auth flows.** Find-password verification + reset uses the
  `user/auth/password/email/{code,verify}` and `PATCH user/auth/password`
  endpoints (one-time token in `Authorization` header). Signup send-code
  now uses `user/auth/email/code` (`postUserEmailCode`); verify still uses
  legacy `auth/email/verify` (`verifyEmailCode`) until the matching
  `user/auth/email/verify` swagger entry is published. The legacy
  `postEmailCode` (`auth/email/code`) function is kept as a fallback but
  no longer wired to signup.
- **SNS auth (Google + LINE).** Login/signup via `/user/auth/{google,line}/{login,link,signup}`
  3-step flow. Both providers share the request/response shape, so `services/auth.ts`
  defines `PostSns*` types with per-provider aliases; only the id_token layer differs
  (`googleIdentity.ts` popup vs `lineIdentity.ts` redirect). Apple/Kakao/Naver not
  implemented. See `.claude/references/sns-auth-flow.md`.
  - **LINE is redirect-based, not popup.** `liff.login()` leaves the page, so
    `SocialLoginButtons` resumes on mount — but only when it set the `sns:linePending`
    flag itself. Judging by LIFF session alone would hijack `/login` for anyone with a
    live LIFF session.
  - **Never consume `sns:linePending` when reading it.** The resume is interrupted
    twice: StrictMode double-invokes the effect, and LIFF reloads the page from the
    primary redirect URL to the secondary one. Clearing the flag up front means the
    holder is always the side that gets discarded, so nobody finishes the login — this
    was a real bug. `readLineLoginPending()` only peeks (TTL 5min) and
    `clearLineLoginPending()` runs at terminal outcomes only; the in-flight token
    lookup is shared through a `useRef` so the second invocation joins it. On a load
    where `isLineRedirectPending()` is true, a missing token is not a cancellation.
    Regression test: `SocialLoginButtons.test.tsx`.
  - **LINE id_token lives 1h, the LIFF session 12h.** `isLoggedIn()` stays true after
    the token dies and LIFF has no renew API, so `getValidLineIdToken()` checks `exp`
    up front and `startLineLogin()` calls `liff.logout()` before `liff.login()`.
  - **LINE may not provide an email** (scope unapproved / user declined / no email on
    the account). The server then returns `needsEmail`/`emailToken` instead of a
    signupToken, and the user verifies an email inside the SNS signup form via
    `line/email/{code,verify}`. The verify response has the same shape as `login`, so the
    form re-branches on it through the same classifier the login screen uses
    (`classifySnsAuthResponse` in `login/lib/snsAuthOutcome.ts`) — an already-linked
    account logs straight in, an existing account opens the link dialog, and only a
    `signupToken` unlocks submit. `SnsSignupContext` is a `status`-tagged union of
    `"ready"` (`signupToken`) and `"emailPending"` (`emailToken`) — narrow with
    `isSnsSignupReady()`; the literal tag is what keeps the two tokens mutually
    exclusive at the type level.
  - **The server answers 401 for both an expired token and a wrong code.** Callers must
    pre-check `exp` with `isSnsTokenExpired()` (`login/lib/snsToken.ts`) so a remaining
    401 can be read as a code mismatch.
  - The LINE button renders only when `NEXT_PUBLIC_LINE_LIFF_ID` is set.
