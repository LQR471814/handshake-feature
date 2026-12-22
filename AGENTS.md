# Handshake project index

Handshake is a browser-only job search prototype built with Solid 2, TypeScript, and Vite. The listings use local demo data.

Source lives under `src/` in three groups: `components/` (Solid UI and Tailwind styles), `domain/` (types, seed data, collections, matching), and `lib/` (framework helpers). Modules import each other through the `~/*` alias, which maps to `src/*` (configured in `tsconfig.json` and `vite.config.ts`).

## Where to look

| Area                                           | Source                                                                                                                                                                       |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| HTML entry and app mount                       | [index.html](index.html), [src/main.tsx](src/main.tsx)                                                                                                                       |
| App shell: search, toolbar, shortcuts, layout  | [src/components/app.tsx](src/components/app.tsx)                                                                                                                             |
| Filter panel and drawer                        | [src/components/filter-panel.tsx](src/components/filter-panel.tsx)                                                                                                           |
| Job list and detail pane                       | [src/components/job-results.tsx](src/components/job-results.tsx), [src/components/job-details.tsx](src/components/job-details.tsx)                                           |
| Sidebar, follow button, shared class fragments | [src/components/sidebar.tsx](src/components/sidebar.tsx), [src/components/follow-button.tsx](src/components/follow-button.tsx), [src/components/ui.ts](src/components/ui.ts) |
| Theme tokens, layout, breakpoints, animations  | [src/components/styles.css](src/components/styles.css)                                                                                                                       |
| Job and employer types, filter defaults        | [src/domain/models.ts](src/domain/models.ts)                                                                                                                                 |
| Seeded jobs, employers, and student profile    | [src/domain/data.ts](src/domain/data.ts)                                                                                                                                     |
| Collections and employer follows               | [src/domain/catalog.ts](src/domain/catalog.ts), [src/domain/follows.ts](src/domain/follows.ts)                                                                               |
| Matching and sorting                           | [src/domain/matcher.ts](src/domain/matcher.ts)                                                                                                                               |
| Reactive collection helper                     | [src/lib/observe-collection.ts](src/lib/observe-collection.ts)                                                                                                               |
| Matcher tests and browser flows                | [src/domain/matcher.test.ts](src/domain/matcher.test.ts), [e2e/jobs.spec.ts](e2e/jobs.spec.ts)                                                                               |
| Project tooling                                | [package.json](package.json), [biome.json](biome.json), [playwright.config.ts](playwright.config.ts)                                                                         |

## Change entry points

- Filter changes flow from the controls in `components/app.tsx` through `FilterState` and `rankJobs`. Update the control, default, and matcher together when adding a filter. Selections within an array facet use OR, and different facets combine with AND.
- The right filter column and mobile drawer share one live filter state. Keep the 1280 px breakpoint in sync between `components/app.tsx` and `components/styles.css`.
- The app stores followed employer IDs in `localStorage` under `pathlume.followed-employers`. The matcher receives those IDs from the app.

## Matcher design and the TanStack DB question

`rankJobs` in `domain/matcher.ts` filters and sorts `jobListings.toArray` in plain JavaScript, outside the TanStack DB query engine. The search input in `app.tsx` keeps `query` for instant display and feeds a 150 ms debounced `debouncedQuery` into the `rankJobs` memo, so filtering runs on a typing pause rather than per keystroke.

A recurring suggestion is to move filtering into a `createLiveQueryCollection` `.where()` so TanStack DB maintains results incrementally. Before attempting that, know what `@tanstack/db@1.0.0-rc.1` actually supports (verified against the installed package and its `skills/db-core/live-queries` docs):

- **No reactive filter parameters.** The query builder has no param or variable binding. Literal values are captured by closure when the query is built; the documented way to change a filter is to recreate the live query collection. That contradicts the library's own guidance to build collections once and not recreate them, and it tears down and rebuilds an IVM pipeline per filter change, so a debounce stays necessary.
- **No array-contains operator.** `inArray(value, list)` tests whether a scalar is in a literal list, and only index-backs when the list is a literal (`func-evaluators.js` `compileIn`). The facets that dominate this app (`majors`, `roles`, `benefits`, `compensation`, `degreeLevels`, `labels`) ask the reverse: does the job's array column contain any selected value. That has no clean operator and would run as an unindexed `fn.where` per-row scan.
- **Indexable operators are `eq`, `gt`, `gte`, `lt`, `lte`, `in` only.** Scalar facets (`employmentType`, `jobType`, `arrangement`, `industry`, `collection`, `authorization`, `employeeRange`, `organizationType`) and booleans (`paid`, `workStudy`, `summer2027`, etc.) map to indexed `where`. `employer`/`keyword` substring search uses `ilike`, which is not indexable. Geo radius (`matchesLocation` haversine) has no operator at all.

Consequence: a conversion would move ~15 cheap scalar checks into idiomatic indexed `where`, while the expensive predicates (array facets, geo, substring) stay as unindexed functional scans with the same complexity as today. For the current 250-job seed and a 10k-scale target, that is a large refactor of `catalog.ts`, `app.tsx`, and the tests for a partial, uncertain payoff on an RC API. **Keep `rankJobs` as the canonical filter path.** Prefer constant-factor tuning (guarded keyword text build, scalar membership checks, precomputed sort keys, debounced input) over an engine rewrite until the dataset genuinely outgrows a linear scan or the TanStack DB array/parameter story improves.

## Commands

- `npm ci` installs dependencies. `npm run dev` starts Vite.
- `npm run check` checks lint, formatting, and imports. `npm run format` formats in place.
- `npm run typecheck` and `npm run build` verify TypeScript and the production bundle.
- `npm test -- src/domain/matcher.test.ts` runs the unit suite. The path keeps Vitest from picking up Playwright specs.
- `npm run test:e2e` runs Chromium tests. The runner uses Playwright's Chromium or a browser specified by `PLAYWRIGHT_CHROMIUM`.
