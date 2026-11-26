# Chess Analyzer

Free, open-source game review for your Chess.com games. Stockfish runs in your browser, so analysis costs nothing and nothing leaves your device.

If it helps you, please [star the repo](https://github.com/darkcris1/chess-analyzer) ⭐

> Not affiliated with, endorsed by, or sponsored by Chess.com. Move labels and accuracy are this app's own estimates.

## Features

- Every move labelled: Brilliant, Great, Best, Excellent, Good, Book, Inaccuracy, Mistake, Miss, Blunder
- Accuracy per player, eval bar, clickable eval graph, best-move arrow and engine line
- Explore your own lines: move pieces on the board, each move gets analyzed and labelled, then jump back to the game
- Load games by username, profile URL, game URL or pasted PGN
- Shortcut URLs (put the site in front of a Chess.com link):
  - `<site>/chess.com/<username>`: recent games, latest one reviewed automatically
  - `<site>/chess.com/game/live/<id>`: that game (asks once whose game it is, then remembers)
  - `<site>/https://www.chess.com/game/live/<id>` works too
- Clocks: each player's remaining time at every move, plus time spent per move (from the game's PGN clock data)
- Move sounds for moves, captures, castling, checks and promotions (mute button in the controls)
- Reviews cached on your device, so reopening a game is instant
- Works on phone, tablet and desktop

## Quick start

Needs [Bun](https://bun.sh) 1.4+.

```sh
git clone https://github.com/darkcris1/chess-analyzer.git
cd chess-analyzer
bun install      # also copies Stockfish into static/stockfish/
bun run dev      # http://localhost:5173
```

Other scripts:

```sh
bun run test     # unit tests (vitest)
bun run check    # type check (svelte-check)
bun run build    # production build into build/ (@sveltejs/adapter-bun)
bun run start    # serve the build: bun ./build (PORT=3000 by default)
bun run openings # rebuild static/openings.json from lichess chess-openings
```

## Deploy

Built with [`@sveltejs/adapter-bun`](https://svelte.dev/docs/kit/adapter-bun). All packages are dev dependencies, so they get bundled and the server needs no `node_modules`:

```sh
bun install --frozen-lockfile
bun run build
PORT=3000 ORIGIN=https://your.domain CHESSCOM_CONTACT=you@example.com bun ./build
```

Copy `build/` to the server (self-contained, no `node_modules` or `package.json` needed). Behind a reverse proxy, set `PROTOCOL_HEADER=x-forwarded-proto` and `HOST_HEADER=x-forwarded-host` (or `ORIGIN`). Other runtime options: see the adapter docs.

### Vercel

Works out of the box: when `VERCEL` is set, `vite.config.ts` switches to `@sveltejs/adapter-vercel`, which runs the server on Vercel's Bun runtime (`bun1.4.x`, pinned in the adapter config). In Project Settings use Framework Preset **SvelteKit** and leave Build Command and Output Directory on default. Set `CHESSCOM_CONTACT` under Environment Variables.

## Configuration

Env vars, set in the shell or a `.env` file (Bun loads `.env` automatically):

| Var | Default | Use |
| --- | --- | --- |
| `SOURCE_URL` | `https://github.com/darkcris1/chess-analyzer` | GitHub star button, footer and `/credits` source link. Point forks to your own repo (GPL-3 source offer). |
| `CHESSCOM_CONTACT` | none | Email or URL added to the User-Agent sent to `api.chess.com`, as their API terms ask. Set it when hosting publicly. |

## How it works

- Games come from the [Chess.com Published-Data API](https://www.chess.com/news/view/published-data-api) via small server routes (`src/routes/api/*`). That API has no lookup by game id, so single games are found in one player's last 6 monthly archives.
- Stockfish 17.1 (single-thread lite WASM) evaluates every position at depth 12/16/20 with 2 lines, in a Web Worker. No special server headers needed, so it runs on iOS Safari too.
- Each move's loss = mover's win chance after the best move minus after the played move (lichess win % model):
  - Best: engine's top move. Excellent <= 2%. Good <= 5%. Inaccuracy <= 10%. Mistake <= 20%. Blunder > 20%.
  - Great: top move when the 2nd choice is >= 20% worse (not a plain recapture).
  - Brilliant: top or excellent move that leaves >= 2 points of material hanging, keeps you >= 50%, and you weren't already winning anyway.
  - Miss: opponent just erred (>= 15%) and you gave back >= 10% without falling into a losing spot.
  - Book: opening moves from the game's ECO data or the lichess openings list.
- Accuracy uses the lichess method (volatility-weighted plus harmonic mean of per-move accuracy). It runs higher than Chess.com's numbers.

## Project layout

```
src/lib/const.ts          shared constants
src/lib/parse-input.ts    username / URL / PGN parsing
src/lib/server/           Chess.com API client (server only)
src/lib/engine/           Stockfish worker wrapper + analysis loop
src/lib/review/           classification, accuracy, sacrifice + book detection (unit tested)
src/lib/components/       board, eval bar, graph, move list, summary, review page
src/routes/               pages, API proxy, /credits
```

Contributor and AI-agent notes: [AGENTS.md](AGENTS.md).

## Contributing

Issues and PRs welcome. Run `bun run test` and `bun run check` before opening a PR. UI changes must work on Chrome, Firefox, Safari (incl. iOS) and Edge from 320px to 1440px wide.

## License

[GPL-3.0-or-later](LICENSE). The board ([chessground](https://github.com/lichess-org/chessground)) and engine ([Stockfish](https://stockfishchess.org)) are GPL-3, so this app is too. Full third-party credits are on the `/credits` page:

- Stockfish (GPL-3), via [stockfish.js](https://github.com/nmrugg/stockfish.js). License and authors served at `/stockfish/Copying.txt` and `/stockfish/AUTHORS`.
- chessground (GPL-3), chess.js (BSD-2), Svelte/SvelteKit (MIT)
- Piece images by Colin M.L. Burnett, CC BY-SA 3.0
- Opening names from [lichess chess-openings](https://github.com/lichess-org/chess-openings), CC0

"Chess.com" is a trademark of its owner, used only to say where games come from.
