<script lang="ts">
	import { LABEL_META, MOVE_LABEL, type MoveLabel } from '#lib/const.ts';

	let { label, size = 22 }: { label: MoveLabel; size?: number } = $props();

	// Text symbols: [text, font size in the 24px viewBox].
	const TEXT: Partial<Record<MoveLabel, [string, number]>> = {
		[MOVE_LABEL.BRILLIANT]: ['!!', 13],
		[MOVE_LABEL.GREAT]: ['!', 16],
		[MOVE_LABEL.INACCURACY]: ['?!', 12.5],
		[MOVE_LABEL.MISTAKE]: ['?', 16],
		[MOVE_LABEL.BLUNDER]: ['??', 13]
	};

	const meta = $derived(LABEL_META[label]);
	const text = $derived(TEXT[label]);
</script>

<svg class="icon" width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={meta.name}>
	<circle cx="12" cy="12" r="11.5" fill={meta.color} stroke="rgb(0 0 0 / 0.35)" stroke-width="1" />
	{#if text}
		<text
			x="12"
			y="12"
			dy="0.36em"
			text-anchor="middle"
			font-size={text[1]}
			font-weight="900"
			font-family="system-ui, -apple-system, 'Segoe UI', Arial, sans-serif"
			letter-spacing="-0.5"
			fill="#fff">{text[0]}</text
		>
	{:else if label === MOVE_LABEL.BEST}
		<path d="M12 4.6l2.2 4.5 5 .7-3.6 3.5.9 5L12 15.9l-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#fff" />
	{:else if label === MOVE_LABEL.EXCELLENT}
		<path
			d="M6.5 11h2.6v7.2H6.5zM10.3 18.2h5.6c.8 0 1.5-.6 1.7-1.4l1.1-4.5c.2-.9-.5-1.8-1.4-1.8h-3.2l.5-2.6c.2-.8-.4-1.6-1.2-1.6-.4 0-.7.2-.9.5l-2.2 4.2z"
			fill="#fff"
		/>
	{:else if label === MOVE_LABEL.GOOD}
		<path d="M7 12.4l3.3 3.3L17 9" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
	{:else if label === MOVE_LABEL.BOOK}
		<path d="M5.5 7.3c2.2-.7 4.4-.4 5.8.7v9.4c-1.4-1-3.6-1.3-5.8-.7zM18.5 7.3c-2.2-.7-4.4-.4-5.8.7v9.4c1.4-1 3.6-1.3 5.8-.7z" fill="#fff" />
	{:else if label === MOVE_LABEL.MISS}
		<path d="M8.3 8.3l7.4 7.4M15.7 8.3l-7.4 7.4" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" />
	{/if}
</svg>

<style>
	.icon {
		display: block;
		flex-shrink: 0;
		filter: drop-shadow(0 1px 1px rgb(0 0 0 / 0.35));
	}
</style>
