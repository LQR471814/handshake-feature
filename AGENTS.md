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
| Reactive collection helper                     | [src/lib/observe-collection.ts](src/lib/observe-collection.ts), [src/lib/reactive-collection.ts](src/lib/reactive-collection.ts)                                             |
| Matcher tests and browser flows                | [src/domain/matcher.test.ts](src/domain/matcher.test.ts), [e2e/jobs.spec.ts](e2e/jobs.spec.ts)                                                                               |
| Project tooling                                | [package.json](package.json), [biome.json](biome.json), [playwright.config.ts](playwright.config.ts)                                                                         |

## Change entry points

- Filter changes flow from the controls in `components/app.tsx` through `FilterState` and `rankJobs`. Update the control, default, and matcher together when adding a filter. Selections within an array facet use OR, and different facets combine with AND.
- The right filter column and mobile drawer share one live filter state. Keep the 1280 px breakpoint in sync between `components/app.tsx` and `components/styles.css`.
- The app stores followed employer IDs in `localStorage` under `handshake.employer-follows` (migrating the legacy `handshake.followed-employers` id array on first load). The matcher receives those IDs from the app.

## Matcher design and the data layer

`rankJobs` in `domain/matcher.ts` filters and sorts `jobListings.toArray` in plain JavaScript. The search input in `app.tsx` keeps `query` for instant display and feeds a 150 ms debounced `debouncedQuery` into the `rankJobs` memo, so filtering runs on a typing pause rather than per keystroke.

The data layer is a small plain-Solid reactive collection (`lib/reactive-collection.ts`), not a query engine. It exposes `toArray`, `get`, `has`, `insert`, `delete`, and `subscribeChanges`; `observeCollection` bridges that into a Solid signal. `catalog.ts` computes the job/employer join once from the static seed (jobs never mutate), and `follows.ts` wraps the collection with localStorage persistence and the legacy-key migration.

This replaced `@tanstack/db`, which added ~75 KB gzip to the app bundle for a live-query engine the app did not benefit from. The reasons the engine was a poor fit, and why `rankJobs` stays the canonical filter path:

- **The dominant facets are array-contains, which the engine could not index.** `majors`, `roles`, `benefits`, `compensation`, `degreeLevels`, and `labels` ask whether a job's array column contains any selected value. There was no indexable operator for that, so those predicates ran as unindexed per-row scans either way.
- **Geo radius (`matchesLocation` haversine) and substring (`employer`/`keyword`) had no indexable operator either.** The expensive predicates all stayed linear scans.
- **Filter changes could not rebind query parameters;** the documented path was to recreate the live-query collection, tearing down and rebuilding the pipeline per filter change.

So the engine indexed only ~15 cheap scalar checks while every expensive predicate stayed a functional scan, for a large API surface and bundle cost. `rankJobs` is a single linear scan with the same asymptotic cost and far less machinery. Measured at the current seed and a 10k target it stays well inside a frame budget (see the performance notes); the result list is virtualized (`lib/virtual-list.tsx`) because rendering, not matching, is the ceiling at scale. Prefer constant-factor tuning (cached keyword haystack, precomputed sort keys, debounced input, scalar membership checks) over reintroducing an engine.

## Commands

- `npm ci` installs dependencies. `npm run dev` starts Vite.
- `npm run check` checks lint, formatting, and imports. `npm run format` formats in place.
- `npm run typecheck` and `npm run build` verify TypeScript and the production bundle.
- `npm test -- src/domain/matcher.test.ts` runs the unit suite. The path keeps Vitest from picking up Playwright specs.
- `npm run test:e2e` runs Chromium tests. The runner uses Playwright's Chromium or a browser specified by `PLAYWRIGHT_CHROMIUM`.
