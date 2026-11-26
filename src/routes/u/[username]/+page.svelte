<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import GameList from '#lib/components/GameList.svelte';
	import Review from '#lib/components/Review.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import type { GameSummary } from '#lib/chesscom.ts';
	import { storageSet } from '#lib/cache.ts';
	import { QUERY_PARAM, STORAGE_KEY } from '#lib/const.ts';

	let { data } = $props();

	const selected = $derived(data.games.find((g) => g.id === page.url.searchParams.get(QUERY_PARAM.GAME)) ?? data.games[0]);

	let listOpen = $state(true);

	// Phones: start collapsed so the board is on screen.
	$effect(() => {
		if (window.matchMedia('(max-width: 699px)').matches) listOpen = false;
	});

	const opponent = $derived.by(() => {
		if (!selected) return '';
		const meWhite = selected.white.username.toLowerCase() === data.username.toLowerCase();
		return (meWhite ? selected.black : selected.white).username;
	});

	// Remembered so shared game links can find the game without asking.
	$effect(() => storageSet(STORAGE_KEY.LAST_USER, data.username));

	function select(g: GameSummary) {
		listOpen = false;
		const url = new URL(page.url.href);
		url.searchParams.set(QUERY_PARAM.GAME, g.id);
		goto(url, { replace: true, reset: false });
	}
</script>

<Seo
	canonicalPath="/u/{encodeURIComponent(data.username.toLowerCase())}"
	title="{data.username}'s Chess.com games: free game review"
	description="Review {data.username}'s recent Chess.com games for free: brilliant moves, blunders, misses and accuracy for every move, with Stockfish."
/>

<div class="title-row">
	<h1 class="title">{data.username}</h1>
	{#if selected}<a class="link" href={selected.url} target="_blank" rel="noopener">Open on chess.com</a>{/if}
</div>

{#if !data.games.length}
	<p class="card empty">No standard chess games found in the last two months.</p>
{:else}
	<details class="recent" bind:open={listOpen}>
		<summary>
			<span class="sum-text">
				<span class="sum-title">Recent games <span class="count">{data.games.length}</span></span>
				{#if !listOpen && opponent}<span class="sum-current">vs {opponent}</span>{/if}
			</span>
			<span class="sum-action">
				{listOpen ? 'Hide' : 'Change'}
				<svg class="chev" class:open={listOpen} width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
					<path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
				</svg>
			</span>
		</summary>
		<GameList games={data.games} username={data.username} selectedId={selected?.id} onselect={select} />
	</details>

	{#if selected}
		<Review pgn={selected.pgn} cacheKey={selected.url} player={data.username} />
	{/if}
{/if}

<style>
	.title-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 0 12px;
		margin-bottom: 4px;
	}

	.title {
		margin: 0;
		font-size: 22px;
		overflow-wrap: anywhere;
	}

	.recent {
		margin-bottom: 12px;
	}

	summary {
		list-style: none;
		cursor: pointer;
		min-height: 48px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 4px 12px 4px 14px;
		margin-bottom: 8px;
		background: var(--bg-raised);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		-webkit-tap-highlight-color: transparent;
	}

	/* Hide the default triangle; the chevron replaces it. Safari needs the -webkit- rule. */
	summary::-webkit-details-marker {
		display: none;
	}

	summary:hover {
		background: var(--bg-hover);
	}

	summary:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.sum-text {
		display: flex;
		align-items: baseline;
		gap: 8px;
		min-width: 0;
	}

	.sum-title {
		flex-shrink: 0;
		font-weight: 700;
	}

	.count {
		display: inline-block;
		min-width: 24px;
		padding: 0 6px;
		margin-left: 4px;
		border-radius: 10px;
		background: var(--bg);
		color: var(--text-muted);
		font-size: 13px;
		text-align: center;
	}

	.sum-current {
		color: var(--text-muted);
		font-size: 14px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.sum-action {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		flex-shrink: 0;
		color: var(--accent);
		font-weight: 700;
		font-size: 14px;
	}

	.chev {
		transition: transform 0.2s;
	}

	.chev.open {
		transform: rotate(180deg);
	}

	.link {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		font-size: 14px;
	}

	.empty {
		padding: 16px;
	}
</style>
