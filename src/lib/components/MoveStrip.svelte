<script lang="ts">
	import type { MoveReview } from '#lib/review/build-review.ts';
	import LabelIcon from './LabelIcon.svelte';

	let { moves, ply, onselect }: { moves: MoveReview[]; ply: number; onselect: (ply: number) => void } = $props();

	let strip: HTMLDivElement;

	// Keep the current move centered. Scrolls only the strip, never the page.
	$effect(() => {
		if (!strip) return;
		const el = strip.querySelector<HTMLElement>(`[data-ply="${ply}"]`);
		if (!el) {
			if (ply === 0) strip.scrollTo({ left: 0, behavior: 'smooth' });
			return;
		}
		strip.scrollTo({ left: el.offsetLeft - strip.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
	});
</script>

<div class="strip" bind:this={strip} aria-label="Moves">
	{#each moves as m (m.ply)}
		<button class="mv" class:active={m.ply === ply} data-ply={m.ply} onclick={() => onselect(m.ply)}>
			{#if m.ply % 2 === 1}<span class="no">{(m.ply + 1) / 2}.</span>{/if}
			<LabelIcon label={m.label} size={18} />
			<span class="san">{m.san}</span>
		</button>
	{/each}
</div>

<style>
	.strip {
		position: relative;
		display: flex;
		gap: 2px;
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scrollbar-width: none;
		-webkit-overflow-scrolling: touch;
		padding: 4px;
		background: var(--bg-raised);
		border-radius: var(--radius);
	}

	.strip::-webkit-scrollbar {
		display: none;
	}

	.mv {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		gap: 5px;
		min-height: 44px;
		padding: 0 10px;
		border: 0;
		border-radius: 6px;
		background: none;
		font-weight: 600;
		font-size: 15px;
		white-space: nowrap;
	}

	.mv.active {
		background: #4b4847;
		outline: 1px solid var(--text-muted);
	}

	.no {
		color: var(--text-muted);
		font-size: 13px;
	}
</style>
