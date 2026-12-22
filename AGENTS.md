# Handshake project index

Handshake is a browser-only job search prototype built with Solid 2, TypeScript, and Vite. The listings use local demo data.

## Where to look

| Area                                                    | Source                                                                                               |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| HTML entry and app mount                                | [index.html](index.html), [src/main.tsx](src/main.tsx)                                               |
| Search, filter panel, employer follows, and job details | [src/main.tsx](src/main.tsx)                                                                         |
| Layout, spacing, and responsive breakpoints             | [src/styles.css](src/styles.css)                                                                     |
| Job and employer types, filter defaults                 | [src/models.ts](src/models.ts)                                                                       |
| Seeded jobs, employers, and student profile             | [src/data.ts](src/data.ts)                                                                           |
| Matching and sorting                                    | [src/matcher.ts](src/matcher.ts)                                                                     |
| Matcher tests and browser flows                         | [src/matcher.test.ts](src/matcher.test.ts), [e2e/jobs.spec.ts](e2e/jobs.spec.ts)                     |
| Project tooling                                         | [package.json](package.json), [biome.json](biome.json), [playwright.config.ts](playwright.config.ts) |

## Change entry points

- Filter changes flow from the controls in `main.tsx` through `FilterState` and `rankJobs`. Update the control, default, and matcher together when adding a filter. Selections within an array facet use OR, and different facets combine with AND.
- The right filter column and mobile drawer share one live filter state. Keep the 1280 px breakpoint in sync between `main.tsx` and `styles.css`.
- The app stores followed employer IDs in `localStorage` under `pathlume.followed-employers`. The matcher receives those IDs from the app.

## Commands

- `npm ci` installs dependencies. `npm run dev` starts Vite.
- `npm run check` checks lint, formatting, and imports. `npm run format` formats in place.
- `npm run typecheck` and `npm run build` verify TypeScript and the production bundle.
- `npm test -- src/matcher.test.ts` runs the unit suite. The path keeps Vitest from picking up Playwright specs.
- `npm run test:e2e` runs Chromium tests. The runner uses Playwright's Chromium or a browser specified by `PLAYWRIGHT_CHROMIUM`.
