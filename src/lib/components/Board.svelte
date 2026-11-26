<script lang="ts" module>
	export interface Arrow {
		from: string;
		to: string;
		brush: 'green' | 'red' | 'blue' | 'yellow' | 'paleBlue';
	}
</script>

<script lang="ts">
	import { Chess } from 'chess.js';
	import { Chessground } from 'chessground';
	import type { Api } from 'chessground/api';
	import type { Key } from 'chessground/types';
	import 'chessground/assets/chessground.base.css';
	import 'chessground/assets/chessground.cburnett.css';
	import { COLOR, type Color, type MoveLabel } from '#lib/const.ts';
	import LabelIcon from './LabelIcon.svelte';

	let {
		fen,
		orientation = COLOR.WHITE,
		lastMove,
		arrows = [],
		badge,
		onmove
	}: {
		fen: string;
		orientation?: Color;
		lastMove?: [string, string];
		arrows?: Arrow[];
		badge?: { square: string; label: MoveLabel };
		/** Set to let the user move pieces. Return false to reject the move. */
		onmove?: (from: string, to: string) => boolean;
	} = $props();

	/** Legal destinations per square for the side to move. */
	function legalDests(chess: Chess): Map<Key, Key[]> {
		const dests = new Map<Key, Key[]>();
		for (const m of chess.moves({ verbose: true })) {
			const list = dests.get(m.from);
			if (list) list.push(m.to);
			else dests.set(m.from, [m.to]);
		}
		return dests;
	}

	let el: HTMLDivElement;
	let cg = $state.raw<Api>();
	let boardWidth = $state(400);
	// Badge about 40% of a square, like chess.com.
	const badgeSize = $derived(Math.max(18, Math.round((boardWidth / 8) * 0.42)));

	$effect(() => {
		const api = Chessground(el, {
			coordinates: true,
			premovable: { enabled: false },
			movable: {
				free: false,
				showDests: true,
				events: {
					after: (orig, dest) => {
						// Rejected: snap back to the position we were given.
						if (!onmove?.(orig, dest)) api.set({ fen });
					}
				}
			},
			animation: { enabled: true, duration: 150 },
			drawable: {
				enabled: false,
				visible: true,
				brushes: {
					green: { key: 'g', color: '#96bc4b', opacity: 0.9, lineWidth: 11 },
					red: { key: 'r', color: '#ca3431', opacity: 0.9, lineWidth: 11 },
					blue: { key: 'b', color: '#5c8bb0', opacity: 0.9, lineWidth: 11 },
					yellow: { key: 'y', color: '#f7c045', opacity: 0.9, lineWidth: 11 },
					paleBlue: { key: 'pb', color: '#003088', opacity: 0.4, lineWidth: 15 }
				}
			}
		});
		cg = api;
		const ro = new ResizeObserver(() => api.redrawAll());
		ro.observe(el);
		// chessground caches board bounds; layout shifts (game list toggling) make clicks miss.
		const fresh = () => api.state.dom.bounds.clear();
		for (const ev of ['mousedown', 'touchstart']) el.addEventListener(ev, fresh, { capture: true, passive: true });
		return () => {
			for (const ev of ['mousedown', 'touchstart']) el.removeEventListener(ev, fresh, { capture: true });
			ro.disconnect();
			api.destroy();
		};
	});

	$effect(() => {
		if (!cg) return;
		const turn = fen.split(' ')[1] === 'b' ? COLOR.BLACK : COLOR.WHITE;
		let chess: Chess | undefined;
		try {
			chess = new Chess(fen);
		} catch {
			// Invalid FEN: chessground shows what it can.
		}
		const inCheck = !!chess?.inCheck();
		cg.set({
			fen,
			orientation,
			turnColor: turn,
			check: inCheck ? turn : false,
			lastMove: lastMove as Key[] | undefined,
			movable: { color: onmove ? turn : undefined, dests: onmove && chess ? legalDests(chess) : new Map() }
		});
		cg.setAutoShapes(arrows.map((a) => ({ orig: a.from as Key, dest: a.to as Key, brush: a.brush })));
	});

	// Badge sits on the top-right corner of the target square.
	const badgePos = $derived.by(() => {
		if (!badge) return null;
		const file = badge.square.charCodeAt(0) - 97;
		const rank = Number(badge.square[1]) - 1;
		const col = orientation === COLOR.WHITE ? file : 7 - file;
		const row = orientation === COLOR.WHITE ? 7 - rank : rank;
		return { left: ((col + 1) / 8) * 100, top: (row / 8) * 100 };
	});
</script>

<div class="board-wrap" bind:clientWidth={boardWidth}>
	<div class="board" bind:this={el}></div>
	{#if badge && badgePos}
		<div class="badge" style:left="{badgePos.left}%" style:top="{badgePos.top}%">
			<LabelIcon label={badge.label} size={badgeSize} />
		</div>
	{/if}
</div>

<style>
	.board-wrap {
		position: relative;
		width: 100%;
		aspect-ratio: 1 / 1;
	}

	.board {
		width: 100%;
		height: 100%;
	}

	.board :global(.cg-wrap) {
		width: 100%;
		height: 100%;
	}

	.badge {
		position: absolute;
		z-index: 3;
		transform: translate(-65%, -35%);
		pointer-events: none;
		line-height: 0;
	}

	/* chess.com green theme. Top-left square is light in both orientations. */
	.board :global(cg-board) {
		background-color: #ebecd0;
		background-image: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' shape-rendering='crispEdges'><rect width='8' height='8' fill='%23ebecd0'/><path fill='%23739552' d='M1 0h1v1h-1zM3 0h1v1h-1zM5 0h1v1h-1zM7 0h1v1h-1zM0 1h1v1h-1zM2 1h1v1h-1zM4 1h1v1h-1zM6 1h1v1h-1zM1 2h1v1h-1zM3 2h1v1h-1zM5 2h1v1h-1zM7 2h1v1h-1zM0 3h1v1h-1zM2 3h1v1h-1zM4 3h1v1h-1zM6 3h1v1h-1zM1 4h1v1h-1zM3 4h1v1h-1zM5 4h1v1h-1zM7 4h1v1h-1zM0 5h1v1h-1zM2 5h1v1h-1zM4 5h1v1h-1zM6 5h1v1h-1zM1 6h1v1h-1zM3 6h1v1h-1zM5 6h1v1h-1zM7 6h1v1h-1zM0 7h1v1h-1zM2 7h1v1h-1zM4 7h1v1h-1zM6 7h1v1h-1z'/></svg>");
		background-size: 100% 100%;
	}

	/* Legal-move hints like chess.com: dot on empty squares, ring on captures. */
	.board :global(cg-board square.move-dest) {
		background: radial-gradient(rgb(0 0 0 / 0.2) 22%, transparent 23%);
		cursor: pointer;
	}

	.board :global(cg-board square.oc.move-dest) {
		background: radial-gradient(transparent 0 79%, rgb(0 0 0 / 0.2) 80%);
	}

	.board :global(cg-board square.move-dest:hover) {
		background: rgb(255 255 255 / 0.25);
	}

	.board :global(cg-board square.selected) {
		background-color: rgb(255 255 51 / 0.5);
	}

	.board :global(cg-board square.last-move) {
		background-color: rgb(255 255 51 / 0.5);
	}

	.board :global(cg-board square.check) {
		background: radial-gradient(ellipse at center, rgb(255 0 0 / 1) 0%, rgb(231 0 0 / 1) 25%, rgb(169 0 0 / 0) 89%);
	}

	/* Coords inside the edge squares, colored opposite to the square. */
	.board :global(.cg-wrap coords) {
		opacity: 1;
		font-family: system-ui, -apple-system, 'Segoe UI', Arial, sans-serif;
		font-weight: 700;
		font-size: clamp(9px, 1.9vw, 13px);
	}

	.board :global(.cg-wrap coords.ranks) {
		left: 3px;
		top: 0;
		width: auto;
	}

	.board :global(.cg-wrap coords.ranks coord) {
		flex: 1 1 0;
		transform: none;
		padding-top: 2px;
	}

	.board :global(.cg-wrap coords.files) {
		left: 0;
		bottom: 1px;
		height: auto;
		text-transform: lowercase;
	}

	.board :global(.cg-wrap coords.files coord) {
		flex: 1 1 0;
		text-align: right;
		padding-right: 3px;
	}

	.board :global(.cg-wrap coords:not(.black) coord:nth-child(odd)),
	.board :global(.cg-wrap coords.black coord:nth-child(even)) {
		color: #ebecd0;
	}

	.board :global(.cg-wrap coords:not(.black) coord:nth-child(even)),
	.board :global(.cg-wrap coords.black coord:nth-child(odd)) {
		color: #739552;
	}
</style>
