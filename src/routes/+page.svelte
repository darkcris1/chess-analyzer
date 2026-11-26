<script lang="ts">
	import { page } from '$app/state';
	import SearchForm from '#lib/components/SearchForm.svelte';

	const origin = $derived(page.url.origin);
</script>

<svelte:head>
	<title>Chess Analyzer</title>
	<meta name="description" content="Free chess game review for your Chess.com games: brilliant moves, blunders, accuracy." />
</svelte:head>

<section class="hero">
	<h1>Review your chess.com games</h1>
	<p class="sub">Brilliant moves, blunders, misses and accuracy, computed in your browser with Stockfish.</p>
	<SearchForm />
</section>

<section class="tips card">
	<h2>Shortcut URLs</h2>
	<p>Put this site in front of a Chess.com profile or game link:</p>
	<ul>
		<li><code>{origin}/chess.com/<em>username</em></code> reviews their latest game</li>
		<li><code>{origin}/chess.com/game/live/<em>id</em></code> reviews that game (asks whose game it is once)</li>
		<li><code>{origin}/https://www.chess.com/game/live/<em>id</em></code> works too</li>
	</ul>
</section>

<style>
	.hero {
		max-width: 640px;
		margin: 24px auto 32px;
		text-align: center;
	}

	h1 {
		font-size: clamp(26px, 5vw, 40px);
		margin: 0 0 8px;
	}

	.sub {
		color: var(--text-muted);
		margin: 0 0 20px;
	}

	.tips {
		max-width: 640px;
		margin: 0 auto;
		padding: 16px 20px;
	}

	h2 {
		font-size: 18px;
		margin: 0 0 8px;
	}

	ul {
		padding-left: 20px;
		margin: 8px 0 0;
	}

	li {
		margin: 6px 0;
	}

	code {
		overflow-wrap: anywhere;
		background: var(--bg);
		padding: 2px 6px;
		border-radius: 4px;
		font-size: 14px;
	}
</style>
