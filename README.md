# Tic-Tac-Toe Playwright test suite

A small Playwright/TypeScript base project for the uploaded Tic-Tac-Toe app.

## Setup

```bash
npm install
npx playwright install
npm install -D http-server
```

## Start the app, then run:

```bash
npx http-server ./app -p 3000
npx playwright test
```


The Playwright config automatically starts the static app from `app/` on port 3000. You do not need to start a separate server.

## Useful commands

```bash
npm run test:headed
npm run test:ui
npm run test:debug
npm run report
```

## Test files

- `tests/authentication.spec.ts` - registration, login, validation, logout, persistence, account deletion
- `tests/game.spec.ts` - board, moves, computer turn, difficulty, hint, reset/new game, terminal state, winning cells, score UI
- `tests/navigation.spec.ts` - navigation and session persistence
- `tests/profile.spec.ts` - username, validation, duplicate name, statistics
- `tests/history.spec.ts` - empty state, game records, result types, clear history
- `tests/settings.spec.ts` - language, RTL, theme, persistence, mobile viewport, keyboard focus
- `tests/accessibility.spec.ts` - accessibility smoke checks
- `tests/smoke.spec.ts` - basic authenticated smoke

## Selector strategy

The app provides `data-testid` attributes for many important elements. The suite uses those where the selector is stable and accessible roles/text where that is more appropriate.

## Browser projects

The config includes Chromium To run one project only:

```bash
npx playwright test
```