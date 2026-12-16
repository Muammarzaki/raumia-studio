# Raumia Studio

A lightweight Nuxt 4 application starter. The app shell and home page are intentionally small so features can be added without having to remove starter demo UI first.

## Requirements

- Bun 1.2 or newer
- Node.js 20.19 or newer

## Getting started

```sh
bun install
bun run dev
```

The development server is available at `http://localhost:3000`.

## Project checks

```sh
bun run check

# Run checks individually
bun run lint
bun run typecheck
bun run test:browser
bun run build
```

`bun run check` runs linting, typechecking, browser tests, and a production build in sequence. `bun run test` is an alias for the browser test suite.

Browser tests run in headless Chromium. If Chromium is not installed yet, run `bunx playwright install chromium` once.

Run `bun run format` to format the application and project configuration files.

## Structure

- `app/app.vue` is the Nuxt application shell.
- `app/pages/` contains file-based routes; `index.vue` is the home page.
- `nuxt.config.ts` contains framework configuration.
- `vitest.config.ts` configures browser component tests.

Add new dependencies only when a feature needs them, and keep `bun.lock` committed so installs remain reproducible.
