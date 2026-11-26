<script lang="ts">
	import { COLOR, type Color } from '#lib/const.ts';

	let { whiteWin, text, orientation = COLOR.WHITE }: { whiteWin: number; text: string; orientation?: Color } = $props();

	const whiteLeads = $derived(whiteWin >= 50);
</script>

<div class="bar" class:flipped={orientation === COLOR.BLACK} aria-label="Evaluation {text}">
	<div class="white" style:height="{whiteWin}%"></div>
	<span class="text" class:top={whiteLeads === (orientation === COLOR.BLACK)} class:dark={whiteLeads}>{text}</span>
</div>

<style>
	.bar {
		position: relative;
		width: 22px;
		align-self: stretch;
		background: #403d39;
		border-radius: 4px;
		overflow: hidden;
		display: flex;
		flex-direction: column-reverse;
		flex-shrink: 0;
	}

	.bar.flipped {
		flex-direction: column;
	}

	.white {
		background: #f0f0f0;
		transition: height 0.3s ease;
	}

	.text {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 4px;
		text-align: center;
		font-size: 10px;
		font-weight: 700;
		color: #f0f0f0;
	}

	.text.dark {
		color: #403d39;
	}

	.text.top {
		bottom: auto;
		top: 4px;
	}
</style>
