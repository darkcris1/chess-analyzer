# AGENTS.md

Guide for AI coding agents working in this repo. Human docs: `README.md`.

## What this is

Free game reviewer for Chess.com games. SvelteKit 3 + Svelte 5 runes + TypeScript, on Bun (`@sveltejs/adapter-bun`). Stockfish 17.1 WASM runs in the browser. Server only proxies the Chess.com Published-Data API.

## Commands

Package manager and runtime: Bun 1.4+. Use `bun`, not npm/pnpm/yarn. Lockfile: `bun.lock`.

```sh
bun install      # postinstall copies Stockfish into static/stockfish/ (gitignored)
bun run dev      # http://localhost:5173
bun run test     # vitest, src/**/*.test.ts
bun run check    # svelte-check, must stay 0 errors 0 warnings
bun run build    # must run under Bun (script uses bun --bun vite build)
bun run start    # bun ./build
bun run openings # rebuild static/openings.json (lichess chess-openings, CC0)
```

All packages live in devDependencies on purpose: adapter-bun bundles them, so `bun ./build` needs no node_modules.

Adapters: `@sveltejs/adapter-bun` by default, `@sveltejs/adapter-vercel` when `VERCEL` is set (see `vite.config.ts`). Test a Vercel build locally with `VERCEL=1 bun run build` (writes `.vercel/output`, gitignored).

Run `bun run test` and `bun run check` before saying work is done.

## SvelteKit 3 gotchas

- No `svelte.config.js`. Kit config goes in `sveltekit({...})` in `vite.config.ts`.
- `$lib` removed. Import `#lib/<path>.ts` / `#lib/<path>.svelte` with extension (package.json `imports`).
- `$app/stores` removed. Use `$app/state`.
- `goto` options: `replace`, `reset` (not `replaceState`, `noScroll`, `keepFocus`).
- Env vars defined in `src/env.ts` via `defineEnvVars`, read from `$app/env/public` / `$app/env/private`.

## Layout

- `src/lib/const.ts`: all shared string values (`as const` object + derived type). Add new shared literals here, never repeat them.
- `src/lib/parse-input.ts`: username / profile URL / game URL / PGN parsing.
- `src/lib/server/chesscom.ts`: server-only Chess.com API client. `src/lib/chesscom.ts`: shared types only.
- `src/lib/engine/`: Stockfish UCI worker wrapper (`stockfish.ts`), per-position analysis (`analyze-game.ts`). One shared engine, calls serialized.
- `src/lib/review/`: pure logic, unit tested. Win %, `classify.ts` thresholds, `sacrifice.ts`, `accuracy.ts`, `book.ts`, `build-review.ts` (`reviewMove` classifies one move, reused for user variations).
- `src/lib/components/Review.svelte`: review orchestrator (analysis, navigation, variations).
- `src/lib/components/Board.svelte`: chessground wrapper. Movable when `onmove` is passed.
- Routes: `/` home, `/u/[username]` recent games, `/g/[type]/[id]?user=` one game, `/pgn` pasted PGN, `/[...path]` catch-all for `/chess.com/...` shortcut URLs, `/credits` licenses, `/api/*` proxy.

## Rules

- Only use the documented `api.chess.com/pub` API. Never call `www.chess.com/callback/*` or scrape pages.
- License is GPL-3.0-or-later (chessground and Stockfish are GPL-3). Keep `LICENSE`, `/credits`, footer disclaimer and Stockfish notices intact. New deps must be GPL-3 compatible; list them on `/credits`.
- Do not copy Chess.com assets, piece art, sounds or exact branding. App is not affiliated with Chess.com.
- Every UI change must work on Chrome, Firefox, Safari (macOS + iOS), Edge, at 320 to 1440px wide. No horizontal scroll, tap targets >= 44px, inputs >= 16px font. Size inline SVGs with `width`/`height` attrs.
- Every page renders `<Seo title=... description=...>` (`src/lib/components/Seo.svelte`). Private or thin pages pass `noindex`. New static pages go in `src/routes/sitemap.xml/+server.ts`.
- Sounds are synthesized in `src/lib/sound.ts` (Web Audio). Do not add Chess.com or other copyrighted sound files.
- Browser storage (localStorage, IndexedDB) is optional: wrap in try/catch, app must work without it.
- Comments: 1 line, 2 max, only when the why is not obvious.
- No em dashes in code, comments or docs.
- Classification changes need tests in `src/lib/review/review.test.ts`.

## Testing in a browser

Chessground ignores synthetic (untrusted) pointer events. For scripted board moves set `api.state.trustAllEvents = true` on a temporary dev hook, and remove the hook after.
