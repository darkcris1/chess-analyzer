<script lang="ts">
	import { SOURCE_URL } from '$app/env/public';
	import Seo from '#lib/components/Seo.svelte';
</script>

<Seo
	title="Credits and licenses"
	description="Open-source software, assets and data behind Chess Analyzer: Stockfish, chessground, chess.js and more. Not affiliated with Chess.com."
/>

<article class="card doc">
	<h1>Credits and licenses</h1>

	<h2>This app</h2>
	<p>
		Chess Analyzer is free software under the
		<a href="https://www.gnu.org/licenses/gpl-3.0.html" rel="noopener">GNU General Public License v3.0 or later</a>.
		{#if SOURCE_URL}
			Full source code: <a href={SOURCE_URL} rel="noopener">{SOURCE_URL}</a>.
		{:else}
			Source code is available on request from the site operator.
		{/if}
	</p>

	<h2>Not affiliated with Chess.com</h2>
	<p>
		This is an independent project. It is not affiliated with, endorsed by, or sponsored by Chess.com, LLC.
		"Chess.com" is a trademark of its owner and is used here only to say which site the games come from.
		Game data comes from the public
		<a href="https://www.chess.com/news/view/published-data-api" rel="noopener">Chess.com Published-Data API</a>.
		Move labels, colors and accuracy are this app's own estimates and will not match Chess.com's Game Review.
	</p>

	<h2>Third-party software and assets</h2>
	<ul>
		<li>
			<a href="https://stockfishchess.org" rel="noopener">Stockfish</a> chess engine, GPL-3.0. WebAssembly build from
			<a href="https://github.com/nmrugg/stockfish.js" rel="noopener">stockfish.js</a>
			(<a href="https://github.com/official-stockfish/Stockfish" rel="noopener">engine source</a>,
			<a href="/stockfish/Copying.txt">license</a>, <a href="/stockfish/AUTHORS">authors</a>).
		</li>
		<li><a href="https://github.com/lichess-org/chessground" rel="noopener">chessground</a> board, GPL-3.0-or-later.</li>
		<li><a href="https://github.com/jhlywa/chess.js" rel="noopener">chess.js</a>, BSD-2-Clause.</li>
		<li>
			Piece images by Colin M.L. Burnett ("cburnett"),
			<a href="https://creativecommons.org/licenses/by-sa/3.0/" rel="noopener">CC BY-SA 3.0</a>.
		</li>
		<li>
			Opening names from <a href="https://github.com/lichess-org/chess-openings" rel="noopener">lichess chess-openings</a>, CC0.
		</li>
		<li>Win-chance and accuracy formulas follow the method published by lichess.org.</li>
		<li><a href="https://svelte.dev" rel="noopener">Svelte and SvelteKit</a>, MIT.</li>
	</ul>

	<h2>Privacy</h2>
	<p>
		Analysis runs in your browser. Reviews and settings are stored only on your device. The server only forwards
		username and game lookups to the Chess.com public API. No accounts, ads or tracking.
	</p>
</article>

<style>
	.doc {
		max-width: 760px;
		margin: 0 auto;
		padding: 20px 24px;
		line-height: 1.6;
	}

	h1 {
		margin: 0 0 12px;
		font-size: 26px;
	}

	h2 {
		margin: 20px 0 6px;
		font-size: 18px;
	}

	p,
	li {
		color: var(--text-muted);
		overflow-wrap: anywhere;
	}

	ul {
		padding-left: 20px;
	}
</style>
