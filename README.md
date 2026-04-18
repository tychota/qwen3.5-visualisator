# qwen3.5-visualisator

Didactic visual explorer of the Qwen3.5-MoE architecture. Each layer
traced back to the paper that introduced it.

## Stack

- Vite + React 19 + TypeScript (strict)
- Two themes: `paper` (drafting vellum, light) and `print` (cyanotype
  reproduction, dark). Selected by `data-theme` on `<html>`, persisted
  to `localStorage`, falls back to `prefers-color-scheme`.
- Fonts: Iosevka (body/UI, via `@fontsource/iosevka`) and Departure Mono
  (display/stamps, self-hosted — see `public/fonts/README.md`).
- Design tokens in OKLCH. See `src/styles/tokens.css`.

## Run

```sh
pnpm install
pnpm dev
```

The dev server opens on http://localhost:5173.

## Design

Design rationale and brand context live in `.impeccable.md` at the
project root.

The repo ships with an `impeccable` linter hook that runs on `git
push` to catch AI-slop regressions (gradient text, side-stripe
card borders, glassmorphism, etc.). Activate once per clone:

```sh
npm run hooks:install
```

Run it manually any time with `npm run design:check`.
