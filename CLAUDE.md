@.claude/shared-rules.md

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Need4Deed frontend — a Next.js 15 PWA for a Berlin NGO connecting volunteers with refugee accommodation centers. Deployed on Kubernetes (k3s) — prod on a dedicated Infomaniak VPS, dev/pre on the shared AITS VPS; see the `infra` repo (`infra/CLAUDE.md`, `infra/docs/dev-guide.md`). Open-source with volunteer contributors of varying experience levels.

**Domain vocabulary (required reading):**

- **Deed** — task posted by a center (e.g. "German tutoring", "translation")
- **Volunteer** — registers via public form, has skills, languages, location
- **Center (RAC)** — refugee accommodation center in Berlin
- **Match** — pairing of a volunteer to a deed (currently manual, later automated)
- **SDK** — shared TypeScript types in the sibling `sdk` repo; always import from there, never redefine

## Commands

`package.json`'s `scripts` has the standard ones (dev, build, lint, typecheck, test, dev:docker). No test framework is configured: `yarn test` runs `tests/*.test.mjs` with `node:test`, transpiling the TS modules under test on load with the shared `loadModule` in `tests/helpers/load-module.mjs`.

## Local setup

```bash
git clone https://github.com/need4deed-org/fe.git
cd fe && yarn install   # pulls need4deed-sdk from npm per the pinned version in package.json
cp .env.example .env.local
yarn dev
```

To pick up a new SDK release: `yarn upgrade need4deed-sdk --latest` (see API contract below — never `file:../sdk`, `npm link`, or any other local-linking of the SDK dependency).

## Architecture

**Stack:** Next.js 15 App Router, React 19, TypeScript strict, Styled Components, TanStack Query v5, React Hook Form, Zod, Axios, i18next (en/de).

**Routing:** All routes are under `src/app/[lang]/` — the middleware injects the language prefix automatically, using the `preferred-lang` cookie, then the browser's `Accept-Language` header, then `en`. A language already in the URL always wins and is saved to the cookie. The middleware forwards the URL language to the root layout in the `x-lang` request header for `<html lang>`. Device type (mobile/tablet/desktop) is read from the user-agent in the root layout and available via `DeviceContext`.

**API layer:**

- Next.js rewrites proxy `/{apiPrefix}/*` → backend URL (configured via `API_URL` env var)
- `src/config/axios.ts` handles 401s with automatic token refresh, queues in-flight requests, redirects to login on failure
- All API paths are constants in `src/config/constants.ts`

**Data fetching pattern — use these hooks, don't call axios directly:**

```typescript
// GET with pagination/filtering
useGetQuery<T>({ apiPath, queryKey, params?, staleTime?, enabled? })

// POST/PATCH/PUT/DELETE with toast notifications + cache invalidation
useMutationQuery<TData, TResponse>({ apiPath?, method?, successMessage?, onSuccessCallback?, queryKeyToInvalidate? })
```

Both live in `src/hooks/`. Many resource-specific hooks wrap these (e.g. `useGetVolunteer`, `useUpdateOpportunityStatus`).

**State:** Server state via TanStack Query (5 min `cacheTTL`). Client state via React Context (`DeviceContext`). No global store.

**Forms:** React Hook Form + Zod (`zodResolver`) for all forms; multi-step forms use `FormProvider` + `trigger(fields)` per step.

**Styling:** Styled Components. Follow Figma designs in each issue before styling. Do not introduce new UI libraries.

**i18n:** Translation files at `public/locales/{en,de}/translations.json`. A missing translation key falls back to `de` (i18next `fallbackLng`); the middleware redirects a missing or unsupported route language to the `preferred-lang` cookie language, else `en` (`defaultRouteLang`). Paths the middleware matcher excludes (`/api`, `/health`, `/_next`, `/.well-known`, and static-file extensions such as `.png`, `.json`, `.txt`, `.xml`) never get that redirect; if one reaches `[lang]` (e.g. `/missing.png`), the root layout calls `notFound()`, which gives a plain, unstyled 404 (`[lang]/not-found.tsx` sits below the root layout, so it cannot render). Keep the extension list explicit: email links such as `/verify-email/<JWT>` have dots in the last segment and must still get the language redirect.

## Key constraints

- **SDK types:** Import from `need4deed-sdk`. Never redefine types that exist there.
- **Data protection:** No personal data in URLs, `localStorage`/`sessionStorage` beyond minimum, or `console.log` calls.
- **Dependencies:** Check what's already installed before adding anything new.
- **PWA performance:** Target mobile + lower-bandwidth users; avoid large dependencies.
- **PRs:** Keep small (one component or feature). Do not merge your own PRs.

## Branching & commits

Branch: `yourname/feature-name` (e.g. `alex/deed-card-component`)

Commit prefixes: 🎨 style · 🐛 fix · ✨ feature · 📝 docs · ♻️ refactor · 🔥 remove

## API contract

The runtime contract is at https://app.need4deed.org/swagger/json

The transpile time contract is at SDK (`yarn upgrade need4deed-sdk --latest`)

## Documentation

Read all documentation in the [/docs](./docs/) directory and follow them closely
