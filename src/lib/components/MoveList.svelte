<script lang="ts">
	import LabelIcon from './LabelIcon.svelte';
	import type { MoveReview } from '#lib/review/build-review.ts';
	import { formatSpent } from '#lib/review/clock.ts';

	let {
		moves,
		times = null,
		ply,
		onselect
	}: {
		moves: MoveReview[];
		/** Seconds spent per ply (index = ply - 1), when the PGN has clocks. */
		times?: number[] | null;
		ply: number;
		onselect: (ply: number) => void;
	} = $props();

	const rows = $derived(
		Array.from({ length: Math.ceil(moves.length / 2) }, (_, i) => ({ no: i + 1, white: moves[i * 2], black: moves[i * 2 + 1] }))
	);

	let list: HTMLOListElement;
	// Scroll the list only; scrollIntoView would also scroll the page off the board on mobile.
	$effect(() => {
		const el = list?.querySelector(`[data-ply="${ply}"]`);
		if (!el) return;
		const r = el.getBoundingClientRect();
		const lr = list.getBoundingClientRect();
		if (r.top < lr.top) list.scrollTop += r.top - lr.top;
		else if (r.bottom > lr.bottom) list.scrollTop += r.bottom - lr.bottom;
	});
</script>

{#snippet cell(m: MoveReview | undefined)}
	{#if m}
		<button class="move" class:active={m.ply === ply} data-ply={m.ply} onclick={() => onselect(m.ply)}>
			<LabelIcon label={m.label} size={22} />
			<span>{m.san}</span>
			{#if times}<span class="spent" title="Time spent">{formatSpent(times[m.ply - 1])}</span>{/if}
		</button>
	{:else}
		<span></span>
	{/if}
{/snippet}

<ol class="list" bind:this={list}>
	{#each rows as row (row.no)}
		<li class="row">
			<span class="no">{row.no}.</span>
			{@render cell(row.white)}
			{@render cell(row.black)}
		</li>
	{/each}
</ol>

<style>
	.list {
		list-style: none;
		margin: 0;
		padding: 4px;
		max-height: 420px;
		overflow-y: auto;
	}

	.row {
		display: grid;
		grid-template-columns: 36px 1fr 1fr;
		align-items: center;
	}

	.row:nth-child(odd) {
		background: rgb(255 255 255 / 0.03);
	}

	.no {
		color: var(--text-muted);
		font-size: 14px;
		padding-left: 6px;
	}

	.spent {
		flex-shrink: 0;
		margin-left: auto;
		padding-left: 4px;
		color: var(--text-muted);
		font-size: 12px;
		font-weight: 500;
		font-variant-numeric: tabular-nums;
	}

	.move {
		width: 100%;
		min-width: 0;
		overflow: hidden;
		display: flex;
		align-items: center;
		gap: 6px;
		min-height: 44px;
		padding: 0 8px;
		border: 0;
		border-radius: 4px;
		background: none;
		text-align: left;
		font-weight: 600;
	}

	.move:hover {
		background: var(--bg-hover);
	}

	.move.active {
		background: #4b4847;
		outline: 1px solid var(--text-muted);
	}

</style>
