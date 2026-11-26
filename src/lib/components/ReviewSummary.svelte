<script lang="ts">
	import { LABEL_META, LABEL_ORDER } from '#lib/const.ts';
	import type { GameReview } from '#lib/review/build-review.ts';
	import LabelIcon from './LabelIcon.svelte';

	let { review, white, black }: { review: GameReview; white: string; black: string } = $props();
</script>

<div class="summary">
	<div class="players">
		<div class="player">
			<span class="name">{white}</span>
			<span class="acc white">{review.accuracy.white.toFixed(1)}</span>
		</div>
		<span class="label">Accuracy</span>
		<div class="player">
			<span class="name">{black}</span>
			<span class="acc black">{review.accuracy.black.toFixed(1)}</span>
		</div>
	</div>

	{#if review.opening}
		<p class="opening">{review.opening}</p>
	{/if}

	<table>
		<thead class="visually-hidden">
			<tr>
				<th scope="col">{white}</th>
				<th scope="col">Move type</th>
				<th scope="col">{black}</th>
			</tr>
		</thead>
		<tbody>
			{#each LABEL_ORDER as label (label)}
				{@const meta = LABEL_META[label]}
				<tr>
					<td class="count" style:color={meta.color}>{review.counts.white[label]}</td>
					<th scope="row">
						<span class="name-cell">
							<LabelIcon {label} size={28} />
							{meta.name}
						</span>
					</th>
					<td class="count" style:color={meta.color}>{review.counts.black[label]}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.summary {
		padding: 12px;
	}

	.players {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: 8px;
		text-align: center;
	}

	.player {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		min-width: 0;
	}

	.name {
		font-weight: 700;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		max-width: 100%;
	}

	.label {
		color: var(--text-muted);
		font-size: 14px;
	}

	.acc {
		font-size: 22px;
		font-weight: 800;
		padding: 4px 14px;
		border-radius: 6px;
	}

	.acc.white {
		background: #f0f0f0;
		color: #262421;
	}

	.acc.black {
		background: #1b1a18;
		color: #fff;
		border: 1px solid var(--border);
	}

	.opening {
		text-align: center;
		color: var(--text-muted);
		margin: 12px 0 0;
		font-size: 14px;
	}

	table {
		width: 100%;
		margin-top: 12px;
		border-collapse: collapse;
	}

	td,
	th {
		padding: 6px 4px;
	}

	.count {
		width: 48px;
		text-align: center;
		font-weight: 800;
		font-size: 18px;
	}

	.name-cell {
		display: flex;
		align-items: center;
		gap: 10px;
		padding-left: 18%;
		font-weight: 700;
		font-size: 16px;
	}

</style>
