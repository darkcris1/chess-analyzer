import { Chess, type PieceSymbol, type Square } from 'chess.js';

export const PIECE_VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const MIN_SAC = 2;

/**
 * True when the move leaves material (minor piece or more) that the opponent can win,
 * net of what the move itself captured. Uses legal captures + one recapture (SEE-lite).
 */
export function isSacrifice(fenBefore: string, uci: string): boolean {
	const chess = new Chess(fenBefore);
	let move;
	try {
		move = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
	} catch {
		return false;
	}
	const gained = move.captured ? PIECE_VALUE[move.captured] : 0;
	const mover = move.color;

	let worst = 0;
	const captures = chess.moves({ verbose: true }).filter((m) => m.captured);
	for (const cap of captures) {
		const target = chess.get(cap.to as Square);
		if (!target || target.color !== mover || PIECE_VALUE[target.type] < 3) continue;
		chess.move(cap);
		const recapture = chess.moves({ verbose: true }).some((m) => m.to === cap.to);
		chess.undo();
		const lost = recapture ? PIECE_VALUE[target.type] - PIECE_VALUE[cap.piece] : PIECE_VALUE[target.type];
		worst = Math.max(worst, lost);
	}
	return worst - gained >= MIN_SAC;
}
