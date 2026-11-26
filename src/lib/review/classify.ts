import { MOVE_LABEL, type MoveLabel } from '#lib/const.ts';

/** Expected-points loss thresholds (0-1). */
export const LOSS = {
	EXCELLENT: 0.02,
	GOOD: 0.05,
	INACCURACY: 0.1,
	MISTAKE: 0.2
} as const;

export interface ClassifyInput {
	/** Mover's win % (0-100) after the engine's best move. */
	bestWin: number;
	/** Mover's win % after the played move. */
	playedWin: number;
	/** Mover's win % after the engine's 2nd choice, if any. */
	secondWin?: number;
	isBest: boolean;
	isBook: boolean;
	isSacrifice: boolean;
	isRecapture: boolean;
	/** Expected-points loss of the opponent's previous move. */
	prevOpponentLoss?: number;
}

export function moveLoss(i: Pick<ClassifyInput, 'bestWin' | 'playedWin' | 'isBest'>): number {
	return i.isBest ? 0 : Math.max(0, i.bestWin - i.playedWin) / 100;
}

export function classify(i: ClassifyInput): MoveLabel {
	if (i.isBook) return MOVE_LABEL.BOOK;
	const loss = moveLoss(i);

	// Good sac that keeps a sound position, and the game was not already won without it.
	if (loss <= LOSS.EXCELLENT && i.isSacrifice && i.playedWin >= 50 && (i.secondWin === undefined || i.secondWin < 90)) {
		return MOVE_LABEL.BRILLIANT;
	}

	// Only good move: 2nd choice is much worse. Plain recaptures do not count.
	if (i.isBest && !i.isRecapture && i.secondWin !== undefined && i.bestWin - i.secondWin >= 20) {
		return MOVE_LABEL.GREAT;
	}

	if (i.isBest) return MOVE_LABEL.BEST;
	if (loss <= LOSS.EXCELLENT) return MOVE_LABEL.EXCELLENT;
	if (loss <= LOSS.GOOD) return MOVE_LABEL.GOOD;

	// Opponent just erred and we gave the chance back without falling into a losing spot.
	if (i.prevOpponentLoss !== undefined && i.prevOpponentLoss >= 0.15 && loss >= LOSS.INACCURACY && i.playedWin >= 35) {
		return MOVE_LABEL.MISS;
	}

	if (loss <= LOSS.INACCURACY) return MOVE_LABEL.INACCURACY;
	if (loss <= LOSS.MISTAKE) return MOVE_LABEL.MISTAKE;
	return MOVE_LABEL.BLUNDER;
}
