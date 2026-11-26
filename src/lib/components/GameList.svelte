<script lang="ts">
	import type { GameSummary } from '#lib/chesscom.ts';
	import { COLOR } from '#lib/const.ts';

	let {
		games,
		username,
		selectedId,
		onselect
	}: { games: GameSummary[]; username: string; selectedId?: string; onselect: (game: GameSummary) => void } = $props();

	const DRAW_RESULTS = new Set(['agreed', 'repetition', 'stalemate', 'insufficient', '50move', 'timevsinsufficient']);

	function view(g: GameSummary) {
		const isWhite = g.white.username.toLowerCase() === username.toLowerCase();
		const me = isWhite ? g.white : g.black;
		const opp = isWhite ? g.black : g.white;
		const outcome = me.result === 'win' ? 'W' : DRAW_RESULTS.has(me.result) ? 'D' : 'L';
		return { me, opp, outcome, color: isWhite ? COLOR.WHITE : COLOR.BLACK };
	}

	const fmtDate = (t: number) => new Date(t * 1000).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
</script>

<ul class="games">
	{#each games as g (g.id)}
		{@const v = view(g)}
		<li>
			<button class="game card" class:selected={g.id === selectedId} onclick={() => onselect(g)}>
				<span class="outcome o-{v.outcome}">{v.outcome}</span>
				<span class="info">
					<span class="opp"><span class="piece {v.color}"></span>vs {v.opp.username} ({v.opp.rating})</span>
					<span class="meta">{g.timeClass} · {fmtDate(g.endTime)} · you {v.me.rating}</span>
				</span>
			</button>
		</li>
	{/each}
</ul>

<style>
	.games {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
		gap: 8px;
		max-height: 220px;
		overflow-y: auto;
	}

	.game {
		width: 100%;
		min-height: 56px;
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 8px 10px;
		border: 2px solid transparent;
		text-align: left;
	}

	.game:hover {
		background: var(--bg-hover);
	}

	.game.selected {
		border-color: var(--accent);
	}

	.outcome {
		width: 28px;
		height: 28px;
		flex-shrink: 0;
		border-radius: 6px;
		display: grid;
		place-items: center;
		font-weight: 800;
		font-size: 14px;
	}

	.o-W {
		background: var(--accent);
	}

	.o-L {
		background: var(--danger);
	}

	.o-D {
		background: #8b8987;
	}

	.info {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.opp {
		font-weight: 700;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.meta {
		color: var(--text-muted);
		font-size: 13px;
		text-transform: capitalize;
	}

	.piece {
		display: inline-block;
		width: 10px;
		height: 10px;
		border-radius: 2px;
		margin-right: 6px;
		border: 1px solid #8b8987;
	}

	.piece.white {
		background: #f0f0f0;
	}

	.piece.black {
		background: #1b1a18;
	}
</style>
