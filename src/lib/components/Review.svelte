<script lang="ts">
	import { BLACK, Chess, WHITE, type Color as Side, type Move } from 'chess.js';
	import { untrack } from 'svelte';
	import { cacheGet, cacheSet, storageGet, storageSet } from '#lib/cache.ts';
	import {
		COLOR,
		DEFAULT_DEPTH,
		DEPTH_OPTIONS,
		LOW_END_DEPTH,
		MOVE_LABEL,
		PANEL_TAB,
		REVIEW_STATUS,
		STORAGE_KEY,
		type Color,
		type Depth,
		type PanelTab,
		type ReviewStatus
	} from '#lib/const.ts';
	import { AbortedError, analyzePositions } from '#lib/engine/analyze-game.ts';
	import { bookPliesFromEcoUrl, loadOpeningBook } from '#lib/review/book.ts';
	import { buildReview, reviewMove, type GameReview, type MoveReview } from '#lib/review/build-review.ts';
	import { evalText, whiteWin, type PositionInfo } from '#lib/review/win-chance.ts';
	import Board, { type Arrow } from './Board.svelte';
	import EvalBar from './EvalBar.svelte';
	import EvalGraph from './EvalGraph.svelte';
	import LabelIcon from './LabelIcon.svelte';
	import MoveExplain from './MoveExplain.svelte';
	import MoveList from './MoveList.svelte';
	import MoveStrip from './MoveStrip.svelte';
	import ReviewSummary from './ReviewSummary.svelte';
	import { isMuted, playMoveSound, setMuted } from '#lib/sound.ts';
	import { formatClock, LOW_CLOCK_SEC, moveTimes, parseClocks, parseTimeControl, type TimeControl } from '#lib/review/clock.ts';

	let { pgn, cacheKey, player }: { pgn: string; cacheKey?: string; player?: string } = $props();

	/** A move the user (or "Show line") played off the game. Engine fields fill in later. */
	interface VarMove {
		id: number;
		move: Move;
		pos?: PositionInfo;
		review?: MoveReview;
	}

	/** Side line branching from game position `basePly`. idx 0 = base position. */
	interface Variation {
		basePly: number;
		moves: VarMove[];
		idx: number;
	}

	function initialDepth(): Depth {
		const saved = Number(storageGet(STORAGE_KEY.DEPTH));
		if ((DEPTH_OPTIONS as readonly number[]).includes(saved)) return saved as Depth;
		return typeof navigator !== 'undefined' && (navigator.hardwareConcurrency ?? 8) <= 4 ? LOW_END_DEPTH : DEFAULT_DEPTH;
	}

	function hash(s: string): string {
		let h = 5381;
		for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
		return 'pgn-' + (h >>> 0).toString(36);
	}

	let depth = $state<Depth>(initialDepth());
	let status = $state<ReviewStatus>(REVIEW_STATUS.LOADING);
	let errorMsg = $state('');
	let progress = $state({ done: 0, total: 0 });
	let review = $state.raw<GameReview | null>(null);
	let headers = $state.raw<Record<string, string>>({});
	let history = $state.raw<Move[]>([]);
	// Seconds left after each ply (from [%clk] comments); null when the PGN has none.
	let clocks = $state.raw<number[] | null>(null);
	let timeControl = $state.raw<TimeControl | null>(null);
	let ply = $state(0);
	let tab = $state<PanelTab>(PANEL_TAB.SUMMARY);
	let variation = $state.raw<Variation | null>(null);
	let orientation = $state<Color>(COLOR.WHITE);

	let varSeq = 0;
	// Variation evals run one after another so each move sees the previous move's eval.
	let varChain: Promise<unknown> = Promise.resolve();
	// Aborts on new game, depth change or unmount; variation evals share it.
	let runSignal: AbortSignal | undefined;

	$effect(() => {
		const p = pgn;
		const d = depth;
		const key = cacheKey;
		const ctrl = new AbortController();
		runSignal = ctrl.signal;
		untrack(() => run(p, d, key, ctrl.signal));
		return () => ctrl.abort();
	});

	async function run(p: string, d: Depth, key: string | undefined, signal: AbortSignal) {
		status = REVIEW_STATUS.LOADING;
		review = null;
		variation = null;
		errorMsg = '';
		const chess = new Chess();
		try {
			chess.loadPgn(p);
		} catch {
			status = REVIEW_STATUS.ERROR;
			errorMsg = 'Could not read this PGN.';
			return;
		}
		const moves = chess.history({ verbose: true });
		if (!moves.length) {
			status = REVIEW_STATUS.ERROR;
			errorMsg = 'This game has no moves.';
			return;
		}
		headers = chess.getHeaders();
		history = moves;
		clocks = parseClocks(p, moves.length);
		timeControl = parseTimeControl(headers.TimeControl);
		ply = 0;
		orientation = player && headers.Black?.toLowerCase() === player.toLowerCase() ? COLOR.BLACK : COLOR.WHITE;

		const fenList = [moves[0].before, ...moves.map((m) => m.after)];
		const ck = `${key ?? hash(p)}:d${d}`;
		let positions = await cacheGet<PositionInfo[]>(ck);
		if (signal.aborted) return;
		if (!positions || positions.length !== fenList.length) {
			status = REVIEW_STATUS.ANALYZING;
			progress = { done: 0, total: fenList.length };
			try {
				positions = await analyzePositions(
					fenList,
					d,
					(done, total) => {
						if (!signal.aborted) progress = { done, total };
					},
					signal
				);
			} catch (e) {
				if (e instanceof AbortedError || signal.aborted) return;
				status = REVIEW_STATUS.ERROR;
				errorMsg = `Engine failed: ${e instanceof Error ? e.message : String(e)}`;
				return;
			}
			cacheSet(ck, positions);
		}
		const book = await loadOpeningBook();
		if (signal.aborted) return;
		review = buildReview(moves, positions, { bookPlies: bookPliesFromEcoUrl(headers.ECOUrl), book });
		status = REVIEW_STATUS.DONE;
	}

	// ---- Variations ----

	function updateVarMove(id: number, patch: Partial<VarMove>) {
		if (!variation) return;
		const i = variation.moves.findIndex((m) => m.id === id);
		if (i === -1) return;
		const moves = variation.moves.slice();
		moves[i] = { ...moves[i], ...patch };
		variation = { ...variation, moves };
	}

	function classifyVarMove(id: number) {
		const v = variation;
		const k = v?.moves.findIndex((m) => m.id === id) ?? -1;
		if (!v || k === -1) return;
		const vm = v.moves[k];
		const before = k === 0 ? review?.positions[v.basePly] : v.moves[k - 1].pos;
		if (!vm.pos || !before) return;
		updateVarMove(id, {
			review: reviewMove(vm.move, before, vm.pos, {
				ply: v.basePly + k + 1,
				prevMove: k === 0 ? history[v.basePly - 1] : v.moves[k - 1].move,
				prevLoss: k === 0 ? review?.moves[v.basePly - 1]?.loss : v.moves[k - 1].review?.loss
			})
		});
	}

	function queueAnalysis(vm: VarMove) {
		const d = depth;
		const signal = runSignal ?? new AbortController().signal;
		varChain = varChain
			.then(async () => {
				// Skip moves the user already undid.
				if (signal.aborted || !variation?.moves.some((m) => m.id === vm.id)) return;
				const [pos] = await analyzePositions([vm.move.after], d, () => {}, signal);
				updateVarMove(vm.id, { pos });
				classifyVarMove(vm.id);
			})
			.catch(() => undefined);
	}

	function startVariation(basePly: number, moves: Move[], idx = moves.length) {
		const vms = moves.map((move) => ({ id: ++varSeq, move }));
		variation = { basePly, moves: vms, idx };
		vms.forEach(queueAnalysis);
	}

	/** Board drag/click handler. Returns false for an illegal move. */
	function playMove(from: string, to: string): boolean {
		const chess = new Chess(boardFen);
		// Auto-queen on promotion.
		const legal = chess
			.moves({ verbose: true })
			.find((m) => m.from === from && m.to === to && (!m.promotion || m.promotion === 'q'));
		if (!legal) return false;
		const mv = chess.move(legal.san);

		const v = variation;
		if (!v || v.idx === 0) {
			const base = v ? v.basePly : ply;
			// Same as the game's next move: stay on the main line.
			if (history[base]?.lan === mv.lan) {
				go(base + 1);
				return true;
			}
			startVariation(base, [mv]);
			return true;
		}
		// Same as the next move already in the variation: just step forward.
		if (v.moves[v.idx]?.move.lan === mv.lan) {
			variation = { ...v, idx: v.idx + 1 };
			return true;
		}
		const vm: VarMove = { id: ++varSeq, move: mv };
		variation = { ...v, moves: [...v.moves.slice(0, v.idx), vm], idx: v.idx + 1 };
		queueAnalysis(vm);
		return true;
	}

	function showLine(m: MoveReview) {
		const c = new Chess(m.fenBefore);
		const moves = m.bestLine.map((san) => c.move(san));
		const v = variation;
		// Line for a variation move branches inside the variation, not from the game.
		if (v && varMove?.review === m) {
			const vms = moves.map((move) => ({ id: ++varSeq, move }));
			variation = { ...v, moves: [...v.moves.slice(0, v.idx - 1), ...vms], idx: v.idx };
			vms.forEach(queueAnalysis);
			return;
		}
		startVariation(m.ply - 1, moves, 1);
	}

	function backToGame() {
		if (variation) ply = variation.basePly;
		variation = null;
	}

	function varLabel(vm: VarMove, first: boolean): string {
		const [, turn, , , , full] = vm.move.before.split(' ');
		if (turn === 'w') return `${full}. ${vm.move.san}`;
		return first ? `${full}... ${vm.move.san}` : vm.move.san;
	}

	// ---- What the board shows ----

	const lastPly = $derived(history.length);
	const varMove = $derived(variation && variation.idx > 0 ? variation.moves[variation.idx - 1] : undefined);
	const viewPly = $derived(variation ? variation.basePly : ply);

	const current = $derived<MoveReview | undefined>(varMove ? varMove.review : review?.moves[viewPly - 1]);
	const pos = $derived<PositionInfo | undefined>(
		varMove ? (varMove.pos ?? (variation!.idx > 1 ? variation!.moves[variation!.idx - 2].pos : review?.positions[viewPly])) : review?.positions[viewPly]
	);
	const pending = $derived(varMove && !varMove.review ? `Analyzing ${varMove.move.san}...` : undefined);

	const boardFen = $derived(varMove ? varMove.move.after : (history[viewPly - 1]?.after ?? history[0]?.before ?? 'start'));
	const shownMove = $derived<Move | undefined>(varMove?.move ?? history[viewPly - 1]);
	const lastMove = $derived<[string, string] | undefined>(shownMove ? [shownMove.from, shownMove.to] : undefined);

	// ---- Sound: play when the shown move changes, not on first load of a game ----

	let soundGame: Move[] | null = null;
	let soundFen: string | undefined;
	let muted = $state(false);
	$effect(() => {
		muted = isMuted();
	});

	$effect(() => {
		const fen = boardFen;
		const m = shownMove;
		const h = history;
		untrack(() => {
			if (h !== soundGame) {
				soundGame = h;
				soundFen = fen;
				return;
			}
			if (fen === soundFen) return;
			soundFen = fen;
			if (m) playMoveSound(m);
		});
	});

	function toggleMute() {
		muted = !muted;
		setMuted(muted);
	}

	const arrows = $derived.by<Arrow[]>(() => {
		if (!current?.bestUci || current.uci === current.bestUci || current.label === MOVE_LABEL.BOOK) return [];
		return [{ from: current.bestUci.slice(0, 2), to: current.bestUci.slice(2, 4), brush: 'green' }];
	});
	const badge = $derived(current ? { square: current.to, label: current.label } : undefined);

	const whiteName = $derived(headers.White ?? 'White');
	const blackName = $derived(headers.Black ?? 'Black');
	const spent = $derived(clocks ? moveTimes(clocks, timeControl) : null);

	/** Clock of one side at the shown game ply: its last move's clock, else the starting time. */
	function clockAt(side: Side, p: number): number | undefined {
		if (!clocks) return undefined;
		// Sides alternate, so that side's last move is ply p or p - 1.
		const k = history[p - 1]?.color === side ? p : p - 1;
		return k >= 1 ? clocks[k - 1] : timeControl?.base;
	}

	const toMove = $derived<Side>(
		viewPly === 0 ? (history[0]?.color ?? WHITE) : history[viewPly - 1].color === WHITE ? BLACK : WHITE
	);

	const players = $derived({
		white: {
			name: whiteName,
			rating: headers.WhiteElo,
			acc: review?.accuracy.white,
			clock: clockAt(WHITE, viewPly),
			active: !!clocks && toMove === WHITE
		},
		black: {
			name: blackName,
			rating: headers.BlackElo,
			acc: review?.accuracy.black,
			clock: clockAt(BLACK, viewPly),
			active: !!clocks && toMove === BLACK
		}
	});
	const top = $derived(orientation === COLOR.WHITE ? players.black : players.white);
	const bottom = $derived(orientation === COLOR.WHITE ? players.white : players.black);

	function go(p: number) {
		variation = null;
		ply = Math.max(0, Math.min(lastPly, p));
	}

	function step(delta: number) {
		const v = variation;
		if (v) {
			const idx = v.idx + delta;
			// Stepping back past the branch point returns to the game.
			if (idx < 0) go(v.basePly - 1);
			else variation = { ...v, idx: Math.min(v.moves.length, idx) };
			return;
		}
		go(ply + delta);
	}

	function onkey(e: KeyboardEvent) {
		const t = e.target;
		if (t instanceof Element && t.closest('input, textarea, select')) return;
		const map: Record<string, () => void> = {
			ArrowLeft: () => step(-1),
			ArrowRight: () => step(1),
			Home: () => go(0),
			End: () => go(lastPly),
			Escape: backToGame
		};
		const fn = map[e.key];
		if (fn) {
			e.preventDefault();
			fn();
		}
	}

	// Phones get a fixed bottom nav bar; the body needs room for it.
	$effect(() => {
		if (status === REVIEW_STATUS.ERROR) return;
		document.body.classList.add('has-fixed-nav');
		return () => document.body.classList.remove('has-fixed-nav');
	});

	function setDepth(e: Event) {
		depth = Number((e.target as HTMLSelectElement).value) as Depth;
		storageSet(STORAGE_KEY.DEPTH, String(depth));
	}
</script>

<svelte:window onkeydown={onkey} />

{#snippet playerBar(
	p: { name: string; rating?: string; acc?: number; clock?: number; active: boolean },
	cls: string
)}
	<div class="player {cls}">
		<span class="pname">{p.name}</span>
		{#if p.rating}<span class="rating">({p.rating})</span>{/if}
		<span class="pright">
			{#if p.acc !== undefined}<span class="pacc" title="Accuracy">{p.acc.toFixed(1)}%</span>{/if}
			{#if p.clock !== undefined}
				<span class="clock" class:active={p.active} class:low={p.clock < LOW_CLOCK_SEC} title="Clock">{formatClock(p.clock)}</span>
			{/if}
		</span>
	</div>
{/snippet}

{#if status === REVIEW_STATUS.ERROR}
	<p class="error card">{errorMsg}</p>
{:else}
	<div class="review">
		<section class="board-col" aria-label="Board">
			{@render playerBar(top, 'p-top')}
			<div class="board-row">
				<EvalBar
					whiteWin={pos ? whiteWin(pos) : 50}
					text={pos ? evalText(pos) : ''}
					{orientation}
				/>
				<div class="board-holder">
					<Board fen={boardFen} {orientation} {lastMove} {arrows} {badge} onmove={review ? playMove : undefined} />
				</div>
			</div>
			{@render playerBar(bottom, 'p-bottom')}

			<div class="nav">
				<button onclick={() => go(0)} aria-label="First move">⏮</button>
				<button onclick={() => step(-1)} aria-label="Previous move">◀</button>
				<button onclick={() => step(1)} aria-label="Next move">▶</button>
				<button onclick={() => go(lastPly)} aria-label="Last move">⏭</button>
				<button
					onclick={() => (orientation = orientation === COLOR.WHITE ? COLOR.BLACK : COLOR.WHITE)}
					aria-label="Flip board">⇅</button
				>
				<button onclick={toggleMute} aria-label={muted ? 'Turn sound on' : 'Mute sound'} aria-pressed={muted}>
					<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
						<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
						{#if muted}
							<path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
						{:else}
							<path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
						{/if}
					</svg>
				</button>
			</div>

			{#if variation}
				<div class="var-bar card">
					<div class="var-head">
						<strong>Exploring a variation</strong>
						<button class="back" onclick={backToGame}>↩ Back to game</button>
					</div>
					<div class="var-moves">
						{#each variation.moves as vm, i (vm.id)}
							<button class="var-move" class:active={i + 1 === variation.idx} onclick={() => (variation = { ...variation!, idx: i + 1 })}>
								{#if vm.review}
									<LabelIcon label={vm.review.label} size={18} />
								{:else}
									<span class="spin" aria-label="Analyzing"></span>
								{/if}
								{varLabel(vm, i === 0)}
							</button>
						{/each}
					</div>
				</div>
			{/if}

			{#if review}
				<div class="strip-wrap">
					<MoveStrip moves={review.moves} ply={variation ? -1 : ply} onselect={go} />
				</div>
				<div class="graph-wrap">
					<EvalGraph whiteWins={review.positions.map(whiteWin)} labels={review.moves.map((m) => m.label)} ply={viewPly} onselect={go} />
				</div>
			{/if}
		</section>

		<section class="panel" aria-label="Game review">
			{#if status === REVIEW_STATUS.DONE && review}
				<div class="explain-wrap">
					<MoveExplain move={current} {pending} evalText={pos ? evalText(pos) : ''} onshowline={showLine} />
				</div>
			{:else}
				<div class="progress card">
					<p>
						{status === REVIEW_STATUS.ANALYZING
							? `Analyzing position ${progress.done}/${progress.total}...`
							: 'Loading engine...'}
					</p>
					<div class="track">
						<div class="fill" style:width="{progress.total ? (progress.done / progress.total) * 100 : 0}%"></div>
					</div>
				</div>
			{/if}

			<div class="tabs card">
				<div class="tab-head" role="tablist">
					<button role="tab" aria-selected={tab === PANEL_TAB.SUMMARY} onclick={() => (tab = PANEL_TAB.SUMMARY)}>Summary</button>
					<button role="tab" aria-selected={tab === PANEL_TAB.MOVES} onclick={() => (tab = PANEL_TAB.MOVES)}>Moves</button>
				</div>
				{#if review}
					{#if tab === PANEL_TAB.SUMMARY}
						<ReviewSummary {review} white={whiteName} black={blackName} />
					{:else}
						<MoveList moves={review.moves} times={spent} ply={variation ? -1 : ply} onselect={go} />
					{/if}
				{:else}
					<p class="wait">Review appears when analysis finishes.</p>
				{/if}
			</div>

			<label class="depth">
				Engine depth
				<select value={depth} onchange={setDepth}>
					{#each DEPTH_OPTIONS as d (d)}
						<option value={d}>{d}</option>
					{/each}
				</select>
			</label>
		</section>
	</div>
{/if}

<style>
	.review {
		display: grid;
		gap: 16px;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
	}

	@media (min-width: 900px) {
		.review {
			grid-template-columns: minmax(0, 1fr) minmax(300px, 380px);
		}
	}

	.board-col {
		display: flex;
		flex-direction: column;
		gap: 8px;
		width: 100%;
		max-width: 720px;
		justify-self: center;
	}

	@media (min-width: 900px) {
		.board-col {
			/* Keep the board inside the viewport height on desktop. */
			max-width: min(720px, calc(100vh - 240px));
			max-width: min(720px, calc(100svh - 240px));
		}
	}

	.board-row {
		display: flex;
		gap: 6px;
		align-items: stretch;
	}

	.board-holder {
		flex: 1;
		min-width: 0;
	}

	.player {
		display: flex;
		align-items: center;
		gap: 6px;
		min-height: 24px;
		min-width: 0;
	}

	.pname {
		font-weight: 700;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.rating {
		color: var(--text-muted);
	}

	.pright {
		margin-left: auto;
		display: flex;
		align-items: center;
		gap: 6px;
		flex-shrink: 0;
	}

	.clock {
		min-width: 64px;
		padding: 2px 8px;
		border-radius: 4px;
		background: var(--bg-raised);
		color: var(--text-muted);
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		text-align: right;
	}

	.clock.active {
		background: #f0f0f0;
		color: #262421;
	}

	.clock.low {
		color: var(--danger);
	}

	.pacc {
		font-weight: 700;
		background: var(--bg-raised);
		padding: 2px 8px;
		border-radius: 4px;
	}

	.nav {
		display: grid;
		grid-template-columns: repeat(6, 1fr);
		/* 4px keeps six buttons >= 44px wide at 320px. */
		gap: 4px;
	}

	.nav button,
	.var-bar button,
	.tab-head button {
		min-height: 44px;
		border: 0;
		border-radius: 6px;
		background: var(--bg-raised);
		font-size: 18px;
	}

	.nav button {
		display: grid;
		place-items: center;
	}

	.nav button:hover,
	.tab-head button:hover {
		background: var(--bg-hover);
	}

	.var-bar {
		padding: 8px 10px;
		border-left: 3px solid var(--accent);
	}

	.var-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		flex-wrap: wrap;
		font-size: 14px;
	}

	.var-bar .back {
		font-size: 14px;
		font-weight: 700;
		padding: 0 12px;
		background: var(--bg-hover);
	}

	.var-moves {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
		margin-top: 6px;
	}

	.var-bar .var-move {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 0 10px;
		font-size: 15px;
		font-weight: 600;
		background: none;
	}

	.var-bar .var-move.active {
		background: #4b4847;
		outline: 1px solid var(--text-muted);
	}

	.spin {
		width: 16px;
		height: 16px;
		border: 2px solid var(--text-muted);
		border-top-color: transparent;
		border-radius: 50%;
		animation: spin 0.8s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.panel {
		display: flex;
		flex-direction: column;
		gap: 12px;
		min-width: 0;
	}

	.progress {
		padding: 12px 14px;
	}

	.progress p {
		margin: 0 0 8px;
	}

	.track {
		height: 8px;
		background: var(--bg);
		border-radius: 4px;
		overflow: hidden;
	}

	.fill {
		height: 100%;
		background: var(--accent);
		transition: width 0.2s;
	}

	.tab-head {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 4px;
		padding: 4px;
		border-bottom: 1px solid var(--border);
	}

	.tab-head button {
		font-size: 16px;
		font-weight: 700;
		background: none;
		color: var(--text-muted);
	}

	.tab-head button[aria-selected='true'] {
		background: var(--bg-hover);
		color: var(--text);
	}

	.wait {
		padding: 16px;
		margin: 0;
		color: var(--text-muted);
	}

	.depth {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--text-muted);
	}

	.depth select {
		min-height: 44px;
		padding: 0 8px;
		border-radius: 6px;
		border: 1px solid var(--border);
		background: var(--bg-raised);
	}

	.error {
		padding: 16px;
		color: var(--danger);
	}
	.strip-wrap {
		display: none;
	}

	/* Phones and portrait tablets: one column ordered like a mobile review app. */
	@media (max-width: 899px) {
		.review {
			display: flex;
			flex-direction: column;
			align-items: stretch;
			gap: 8px;
		}

		.board-col,
		.panel {
			display: contents;
		}

		.p-top {
			order: 1;
		}

		.board-row {
			order: 2;
			/* Board edge to edge. */
			margin-left: calc(env(safe-area-inset-left, 0px) - var(--gutter));
			margin-right: calc(env(safe-area-inset-right, 0px) - var(--gutter));
			gap: 0;
		}

		.p-bottom {
			order: 3;
		}

		.var-bar {
			order: 4;
		}

		/* Explanation above the board, like mobile review apps: read it while tapping next. */
		.explain-wrap,
		.progress {
			order: 0;
		}

		.explain-wrap :global(.explain) {
			min-height: 0;
			padding: 10px 12px;
		}

		.strip-wrap {
			display: block;
			order: 6;
			min-width: 0;
			max-width: 100%;
		}

		.graph-wrap {
			order: 7;
		}

		.tabs {
			order: 8;
			margin-top: 4px;
		}

		.depth {
			order: 9;
		}

		.nav {
			position: fixed;
			left: 0;
			right: 0;
			bottom: 0;
			z-index: 20;
			padding: 8px var(--gutter) calc(8px + env(safe-area-inset-bottom, 0px));
			background: var(--bg-raised);
			border-top: 1px solid var(--border);
			box-shadow: 0 -4px 12px rgb(0 0 0 / 0.3);
		}

		.nav button {
			min-height: 48px;
			background: var(--bg-hover);
		}
	}
</style>
