<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import GameList from '#lib/components/GameList.svelte';
	import Review from '#lib/components/Review.svelte';
	import type { GameSummary } from '#lib/chesscom.ts';
	import { storageSet } from '#lib/cache.ts';
	import { QUERY_PARAM, STORAGE_KEY } from '#lib/const.ts';

	let { data } = $props();

	const selected = $derived(data.games.find((g) => g.id === page.url.searchParams.get(QUERY_PARAM.GAME)) ?? data.games[0]);

	let listOpen = $state(true);

	// Remembered so shared game links can find the game without asking.
	$effect(() => storageSet(STORAGE_KEY.LAST_USER, data.username));

	function select(g: GameSummary) {
		listOpen = false;
		const url = new URL(page.url.href);
		url.searchParams.set(QUERY_PARAM.GAME, g.id);
		goto(url, { replace: true, reset: false });
	}
</script>

<svelte:head>
	<title>{data.username} game review</title>
</svelte:head>

<h1 class="title">{data.username}</h1>

{#if !data.games.length}
	<p class="card empty">No standard chess games found in the last two months.</p>
{:else}
	<details class="recent" bind:open={listOpen}>
		<summary>Recent games ({data.games.length})</summary>
		<GameList games={data.games} username={data.username} selectedId={selected?.id} onselect={select} />
	</details>

	{#if selected}
		<p class="link"><a href={selected.url} target="_blank" rel="noopener">Open on chess.com</a></p>
		<Review pgn={selected.pgn} cacheKey={selected.url} player={data.username} />
	{/if}
{/if}

<style>
	.title {
		margin: 0 0 12px;
		font-size: 24px;
		overflow-wrap: anywhere;
	}

	.recent {
		margin-bottom: 12px;
	}

	summary {
		cursor: pointer;
		min-height: 44px;
		display: flex;
		align-items: center;
		font-weight: 700;
	}

	.link {
		margin: 0 0 8px;
		font-size: 14px;
	}

	.empty {
		padding: 16px;
	}
</style>
