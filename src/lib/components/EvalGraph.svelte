<script lang="ts">
	import { LABEL_META, MOVE_LABEL, type MoveLabel } from '#lib/const.ts';

	let {
		whiteWins,
		labels,
		ply,
		onselect
	}: { whiteWins: number[]; labels: MoveLabel[]; ply: number; onselect: (ply: number) => void } = $props();

	const HEIGHT = 80;
	const DOT_LABELS: MoveLabel[] = [MOVE_LABEL.BRILLIANT, MOVE_LABEL.GREAT, MOVE_LABEL.MISTAKE, MOVE_LABEL.MISS, MOVE_LABEL.BLUNDER];

	let width = $state(300);
	const step = $derived(whiteWins.length > 1 ? width / (whiteWins.length - 1) : width);
	const y = (w: number) => HEIGHT - (w / 100) * HEIGHT;

	const area = $derived(
		whiteWins.length
			? `M0,${HEIGHT} ` + whiteWins.map((w, i) => `L${i * step},${y(w)}`).join(' ') + ` L${(whiteWins.length - 1) * step},${HEIGHT} Z`
			: ''
	);

	function pick(e: MouseEvent) {
		const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
		const p = Math.round(((e.clientX - rect.left) / rect.width) * (whiteWins.length - 1));
		onselect(Math.max(0, Math.min(whiteWins.length - 1, p)));
	}
</script>

<!-- Keyboard users step moves with arrow keys; the graph is a mouse/touch shortcut. -->
<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="graph" bind:clientWidth={width} onclick={pick}>
	<svg width={width} height={HEIGHT} viewBox="0 0 {width} {HEIGHT}" role="img" aria-label="Evaluation graph">
		<rect width={width} height={HEIGHT} fill="#403d39" />
		<path d={area} fill="#f0f0f0" />
		<line x1="0" x2={width} y1={HEIGHT / 2} y2={HEIGHT / 2} stroke="#8b8987" stroke-width="1" opacity="0.6" />
		<line x1={ply * step} x2={ply * step} y1="0" y2={HEIGHT} stroke="#81b64c" stroke-width="2" />
		{#each labels as label, i (i)}
			{#if DOT_LABELS.includes(label)}
				<circle cx={(i + 1) * step} cy={y(whiteWins[i + 1])} r="4" fill={LABEL_META[label].color} stroke="#fff" stroke-width="1" />
			{/if}
		{/each}
	</svg>
</div>

<style>
	.graph {
		width: 100%;
		border-radius: 6px;
		overflow: hidden;
		cursor: pointer;
		line-height: 0;
	}
</style>
