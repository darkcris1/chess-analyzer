<script lang="ts">
	import { LABEL_META, MOVE_LABEL, type MoveLabel } from '#lib/const.ts';
	import type { MoveReview } from '#lib/review/build-review.ts';
	import LabelIcon from './LabelIcon.svelte';

	let {
		move,
		pending,
		evalText,
		onshowline
	}: {
		move: MoveReview | undefined;
		/** Text shown while a variation move waits for the engine. */
		pending?: string;
		evalText: string;
		onshowline: (move: MoveReview) => void;
	} = $props();

	const PHRASE: Record<MoveLabel, string> = {
		brilliant: 'is brilliant!',
		great: 'is a great move',
		best: 'is the best move',
		excellent: 'is excellent',
		good: 'is good',
		book: 'is a book move',
		inaccuracy: 'is an inaccuracy',
		mistake: 'is a mistake',
		miss: 'is a miss',
		blunder: 'is a blunder'
	};
	const NO_HINT: MoveLabel[] = [MOVE_LABEL.BEST, MOVE_LABEL.BRILLIANT, MOVE_LABEL.GREAT, MOVE_LABEL.BOOK];
</script>

<div class="explain card">
	{#if pending}
		<div class="head"><strong>{pending}</strong><span class="eval">{evalText}</span></div>
		<p class="muted">The engine is checking this move.</p>
	{:else if move}
		{@const meta = LABEL_META[move.label]}
		<div class="head">
			<LabelIcon label={move.label} size={30} />
			<strong style:color={meta.color}>{move.san} {PHRASE[move.label]}</strong>
			<span class="eval">{evalText}</span>
		</div>
		{@const showBest = !NO_HINT.includes(move.label) && !!move.bestSan}
		{@const showLine = move.bestLine.length > 0 && move.label !== MOVE_LABEL.BOOK}
		{#if showBest || showLine}
			<div class="row2">
				{#if showBest}
					<p class="best">Best was <strong>{move.bestSan}</strong></p>
				{/if}
				{#if showLine}
					<div class="line">
						<span class="muted pv-label">Engine line:</span>
						<span class="pv">{move.bestLine.join(' ')}</span>
						<button class="show" onclick={() => onshowline(move)}>Show line</button>
					</div>
				{/if}
			</div>
		{/if}
	{:else}
		<div class="head"><strong>Starting position</strong><span class="eval">{evalText}</span></div>
		<p class="muted">Use the arrows or click a move to step through the review. Move pieces on the board to explore your own lines.</p>
	{/if}
</div>

<style>
	.explain {
		padding: 12px 14px;
		min-height: 96px;
	}

	.head {
		font-size: 18px;
		display: flex;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
	}

	.eval {
		margin-left: auto;
		font-variant-numeric: tabular-nums;
		background: var(--bg);
		padding: 2px 8px;
		border-radius: 4px;
		font-weight: 700;
	}


	.row2 {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 4px 12px;
		margin-top: 6px;
	}

	.best {
		margin: 0;
		color: var(--accent);
	}

	.line {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
		font-size: 14px;
	}

	.pv {
		font-weight: 600;
		overflow-wrap: anywhere;
	}

	.muted {
		color: var(--text-muted);
	}

	.show {
		min-height: 44px;
		padding: 0 12px;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--bg-hover);
		font-size: 14px;
	}
	/* Phones: keep the card short so the board stays on screen. Show line still plays it. */
	@media (max-width: 899px) {
		.pv,
		.pv-label {
			display: none;
		}

		.head {
			font-size: 16px;
		}
	}
</style>
