<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Review from '#lib/components/Review.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { storageGet, storageSet } from '#lib/cache.ts';
	import { QUERY_PARAM, STORAGE_KEY } from '#lib/const.ts';

	let { data } = $props();
	const g = $derived(data.game);
	let username = $state(storageGet(STORAGE_KEY.LAST_USER) ?? '');

	function lookup(user: string) {
		const url = new URL(page.url.href);
		url.searchParams.set(QUERY_PARAM.USER, user.trim().toLowerCase());
		goto(url, { replace: true });
	}

	$effect(() => {
		if (data.game) {
			storageSet(STORAGE_KEY.LAST_USER, data.user ?? '');
			return;
		}
		// First visit without ?user=: try the last username used on this device.
		const last = storageGet(STORAGE_KEY.LAST_USER);
		if (!data.user && last) lookup(last);
	});

	function submit(e: SubmitEvent) {
		e.preventDefault();
		if (username.trim()) lookup(username);
	}
</script>

{#if g}
	<Seo
		title="{g.white.username} vs {g.black.username}: Chess.com game review"
		canonicalPath="{page.url.pathname}?{QUERY_PARAM.USER}={encodeURIComponent(g.white.username.toLowerCase())}"
		description="Move-by-move review of {g.white.username} ({g.white.rating}) vs {g.black.username} ({g.black.rating}), a {g.timeClass} game on Chess.com: brilliant moves, blunders and accuracy."
	/>
{:else}
	<Seo title="Find a Chess.com game" noindex />
{/if}

{#if g}
	<h1 class="game-h">{g.white.username} vs {g.black.username}</h1>
	<p class="meta">
		<a href="/u/{g.white.username.toLowerCase()}">{g.white.username}</a> vs
		<a href="/u/{g.black.username.toLowerCase()}">{g.black.username}</a>
		· <span class="tc">{g.timeClass}</span> · <a href={g.url} target="_blank" rel="noopener">Open on chess.com</a>
	</p>
	<Review pgn={g.pgn} cacheKey={g.url} player={data.user ?? undefined} />
{:else}
	<form class="ask card" onsubmit={submit}>
		<h1>Whose game is this?</h1>
		<p class="muted">Enter the chess.com username of either player. We look the game up in their public game archive.</p>
		{#if data.message}<p class="err" role="alert">{data.message}</p>{/if}
		<label class="visually-hidden" for="game-user">chess.com username</label>
		<div class="row">
			<input id="game-user" bind:value={username} placeholder="chess.com username" autocomplete="off" autocapitalize="off" spellcheck="false" />
			<button class="btn" type="submit">Find game</button>
		</div>
	</form>
{/if}

<style>
	.game-h {
		margin: 0;
		font-size: 20px;
		overflow-wrap: anywhere;
	}

	.meta {
		margin: 0 0 12px;
		overflow-wrap: anywhere;
	}

	.tc {
		text-transform: capitalize;
	}

	.ask {
		max-width: 560px;
		margin: 24px auto;
		padding: 20px;
	}

	h1 {
		font-size: 22px;
		margin: 0 0 8px;
	}

	.muted {
		color: var(--text-muted);
		margin: 0 0 12px;
	}

	.err {
		color: var(--danger);
		margin: 0 0 12px;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	input {
		flex: 1 1 200px;
		min-width: 0;
		min-height: 44px;
		padding: 10px 12px;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--bg);
	}
</style>
