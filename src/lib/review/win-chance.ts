import type { EngineLine, Score } from '#lib/engine/stockfish.ts';

export const TERMINAL = {
	CHECKMATE: 'checkmate',
	DRAW: 'draw'
} as const;
export type Terminal = (typeof TERMINAL)[keyof typeof TERMINAL];

/** One analyzed position. Engine scores are from the side to move. */
export interface PositionInfo {
	fen: string;
	turn: 'w' | 'b';
	terminal?: Terminal;
	lines: EngineLine[];
}

const CP_CLAMP = 1000;

/** Win chance 0-100 for the side to move (lichess model). */
export function winPercent(score: Score): number {
	if (score.mate !== undefined) return score.mate > 0 ? 100 : 0;
	const cp = Math.max(-CP_CLAMP, Math.min(CP_CLAMP, score.cp ?? 0));
	return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
}

/** Win chance 0-100 for the side to move in this position. */
export function stmWin(pos: PositionInfo): number {
	if (pos.terminal === TERMINAL.CHECKMATE) return 0;
	if (pos.terminal === TERMINAL.DRAW) return 50;
	return pos.lines[0] ? winPercent(pos.lines[0]) : 50;
}

export function whiteWin(pos: PositionInfo): number {
	const w = stmWin(pos);
	return pos.turn === 'w' ? w : 100 - w;
}

/** Eval label from White's side: "+1.3", "-0.4", "M3", "-M2", "1-0", "½-½". */
export function evalText(pos: PositionInfo): string {
	if (pos.terminal === TERMINAL.CHECKMATE) return pos.turn === 'w' ? '0-1' : '1-0';
	if (pos.terminal === TERMINAL.DRAW) return '½-½';
	const line = pos.lines[0];
	if (!line) return '';
	const sign = pos.turn === 'w' ? 1 : -1;
	if (line.mate !== undefined) {
		const m = line.mate * sign;
		return m > 0 ? `M${m}` : `-M${-m}`;
	}
	const cp = ((line.cp ?? 0) * sign) / 100;
	return cp > 0 ? `+${cp.toFixed(1)}` : cp.toFixed(1);
}
