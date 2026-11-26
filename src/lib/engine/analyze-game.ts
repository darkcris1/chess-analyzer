import { Chess } from 'chess.js';
import { TERMINAL, type PositionInfo } from '#lib/review/win-chance.ts';
import { Stockfish } from './stockfish';

let shared: Stockfish | null = null;

/** One engine for the whole app; the WASM load is the slow part. */
export function getEngine(): Stockfish {
	shared ??= new Stockfish();
	return shared;
}

function terminalOf(fen: string): PositionInfo['terminal'] {
	const c = new Chess(fen);
	if (c.isCheckmate()) return TERMINAL.CHECKMATE;
	if (c.isDraw() || c.isStalemate()) return TERMINAL.DRAW;
	return undefined;
}

export class AbortedError extends Error {}

/** Evaluate every position of the game in order. */
export async function analyzePositions(
	fens: string[],
	depth: number,
	onProgress: (done: number, total: number) => void,
	signal: AbortSignal
): Promise<PositionInfo[]> {
	const engine = getEngine();
	const onAbort = () => engine.stop();
	signal.addEventListener('abort', onAbort);
	try {
		const out: PositionInfo[] = [];
		for (const [i, fen] of fens.entries()) {
			if (signal.aborted) throw new AbortedError();
			const terminal = terminalOf(fen);
			const turn = fen.split(' ')[1] as 'w' | 'b';
			const lines = terminal ? [] : (await engine.analyze(fen, depth, 2, signal)).lines;
			if (signal.aborted) throw new AbortedError();
			out.push({ fen, turn, terminal, lines });
			onProgress(i + 1, fens.length);
		}
		return out;
	} finally {
		signal.removeEventListener('abort', onAbort);
	}
}
