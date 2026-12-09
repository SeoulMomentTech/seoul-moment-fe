# Review rules

What a reviewer (human, CI bot, or local agent) should look for in this repo.
`CLAUDE.md` explains how code is written here. This file says what **breaks** here.
Every rule below comes from a real bug or a broken build. Add a line when a new one happens.

## What counts as a failure (flag as High)

### Build breakers (apps/web)
- **A new translation key without its messages entry.** `next build` does not run `i18n:sync`,
  so the committed `src/i18n/messages/*.json` is what ships. A key used in `generateMetadata` /
  `getTranslations` that is missing there fails prerender with `MISSING_MESSAGE`.
  Flag only when the diff introduces a key that is obviously new (and the PR touches no
  `messages/*.json`). Do not guess about keys that may already exist.
- **Fetch failure inside `"use cache"`.** With `cacheComponents: true`, a
  `fetchX(...).catch(() => notFound())` inside a cached scope no longer protects the build:
  one API timeout during prerender aborts the export.
- **`Sentry.captureException` reachable during prerender** without the `isPrerendering()` guard
  (it calls `crypto.randomUUID()`, which cacheComponents blocks).
- **Client URL hooks outside a Suspense boundary** in layouts: `usePathname`, `useParams`,
  `useSearchParams`, and `useTranslations` (uses `useParams` internally).

### Auth
- **LINE login: reading `sns:linePending` and clearing it in the same step.** StrictMode and the
  LIFF redirect reload both interrupt the resume. Clear it only at terminal outcomes
  (`clearLineLoginPending()`). Regression test: `SocialLoginButtons.test.tsx`.
- **SNS 401 handling that does not pre-check token `exp`.** The server returns 401 for both an
  expired token and a wrong code, so a 401 alone cannot be read as a code mismatch.
- **Admin code that treats only 401 as "session expired".** The admin API returns
  `500` + `TokenExpiredError` for an expired access token, and the list just shows empty.

### Money and order state
- Branches on refund / cancellation / order status that miss a status value
  (refund: `REQUESTED` `PROCESSING` `COMPLETED` `FAILED`). A missing branch shows actions on
  orders where they are invalid.
- Allowing a refund whose PG result is unknown (`PROCESSING`) to be marked complete manually or
  started again as a new refund. Its result must be confirmed via retry first, or the customer
  can be refunded twice (see `canCompleteRefundManually` in admin `OrderPage/lib/refund.ts`).

### Architecture
- FSD upward imports in apps/web (`shared` ← `entities` ← `features` ← `widgets` ← `views` ← `app`).
  ESLint already catches most; flag the ones it cannot see (re-exports, dynamic imports).
- Direct `@tanstack/react-query` hooks instead of the `useApp*` wrappers.

## Do not comment on
- Formatting, import order, Tailwind class order or canonical class names.
  Prettier and ESLint enforce these; a comment on them is noise.
- Code the PR did not change. If an existing bug matters, label it **Pre-existing** and never
  make it blocking.
- `src/i18n/messages/*.json` content (synced from Google Sheets), lockfiles, generated files.
- Taste-only refactors (naming preferences, "could be a hook") with no bug behind them.

## Output rules
- Every finding cites `path:line` and quotes the changed line that is the evidence.
  No evidence, no finding.
- At most 3 nits per review.
- If the same bug appears in several places, report it once and list every location.
- The summary starts with a count, e.g. `2 high, 1 nit`, or `No issues found`.
