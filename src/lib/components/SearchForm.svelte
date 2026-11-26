<script lang="ts">
	import { goto } from '$app/navigation';
	import { INPUT_KIND, STORAGE_KEY } from '#lib/const.ts';
	import { parseInput, routeFor } from '#lib/parse-input.ts';

	let { compact = false }: { compact?: boolean } = $props();

	let value = $state('');
	let message = $state('');

	function submit(e: SubmitEvent) {
		e.preventDefault();
		const parsed = parseInput(value);
		if (parsed.kind === INPUT_KIND.PGN) {
			try {
				sessionStorage.setItem(STORAGE_KEY.PASTED_PGN, parsed.pgn);
			} catch {
				message = 'Browser storage is blocked, cannot pass the PGN along.';
				return;
			}
			message = '';
			goto('/pgn');
			return;
		}
		const route = routeFor(parsed);
		if (!route) {
			message = 'Enter a chess.com username, profile or game URL, or paste a PGN.';
			return;
		}
		message = '';
		value = '';
		goto(route);
	}
</script>

<form class="search" class:compact onsubmit={submit}>
	<label class="visually-hidden" for="search-{compact ? 'c' : 'm'}">Username, game URL or PGN</label>
	{#if compact}
		<input id="search-c" bind:value placeholder="Username or chess.com game URL" autocomplete="off" autocapitalize="off" spellcheck="false" />
	{:else}
		<textarea
			id="search-m"
			bind:value
			rows="3"
			placeholder="hikaru, chess.com/member/hikaru, https://www.chess.com/game/live/123... or paste a PGN"
			autocapitalize="off"
			spellcheck="false"
		></textarea>
	{/if}
	<button class="btn" type="submit">Analyze</button>
	{#if message}<p class="msg" role="alert">{message}</p>{/if}
</form>

<style>
	.search {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		width: 100%;
	}

	input,
	textarea {
		flex: 1 1 240px;
		min-width: 0;
		min-height: 44px;
		padding: 10px 12px;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--bg);
	}

	textarea {
		flex-basis: 100%;
		resize: vertical;
	}

	.search:not(.compact) .btn {
		flex: 1 1 100%;
		min-height: 52px;
		font-size: 18px;
	}

	.msg {
		flex-basis: 100%;
		margin: 0;
		color: var(--danger);
		font-size: 14px;
	}
</style>
