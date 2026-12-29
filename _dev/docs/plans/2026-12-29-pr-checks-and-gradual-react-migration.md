# PR checks and gradual React migration

Base: `integration/luis-martins` at `8e539e6c`.
Fix branch: `fix/pr-angular-checks`.

## Rollout

Promote integration through the existing PR process to `master` (the production
branch in this repository). Keep the frontend on its currently released Angular
packages, with its dependency versions and lockfile unchanged. Merging Beast
updates the source and deploys its documentation; package publication and frontend
dependency updates are separate actions.

Migrate frontend features to React incrementally. Retain the Angular packages
during coexistence. This branch already requires Angular 21, so any future Angular
package release needs a distinct, compatible versioning decision before consumers
upgrade. The unchanged `9.1.0` source version is not a release instruction.

## Repairs

- Docs: register themes in the shared Sass state, preserving inheritance and
  export mode. Keep browser output in `dist/docs`, where route generation,
  sitemap generation and deployment expect it.
- Unit tests: explicitly use Zone.js across TestBed resets. Correct the select
  autocomplete event binding. Use local headless Chrome in CI; BrowserStack is
  optional when credentials are supplied.
- Schematics: migrate the tests to Promise APIs and explicit module-based Angular
  fixtures. Resolve AppModule with the current CDK utility instead of interpreting
  a bootstrap AST node as a file path.
- Package smoke: regenerate the stale lockfile, align SSR with the Angular 21.0
  builder, and replace Protractor and Angular Universal 16 with Playwright tests
  against the current SSR server. Test both rendered HTML and a client-side
  interaction with a Beast button. Playwright manages server startup and cleanup.

## Local validation

Validated with Node 22.15.0 and Chrome 149. CI remains configured for Node 20.19.5.

| Check | Result |
| --- | --- |
| `npm run build:packages` | Pass |
| `node --test tools/tests/theme-registration.test.cjs` | 2 passed |
| `npm run docs:build` | Pass, including route indexes and sitemap |
| `CI=true npm test -- playground -c=production-wp --watch=false --browsers=ChromeHeadlessLocal` | 1,165 passed |
| `npm run test:schematics` | 14 passed |
| Smoke `npm ci` | Pass |
| Smoke `npm run build -- --configuration=production` | Pass, browser and SSR |
| Smoke `CHROME_BIN=/usr/bin/google-chrome npm run e2e` | 2 passed |

These are local results. Remote PR checks still require a run on the submitted
commit. No packages were published and no frontend dependencies were changed.
