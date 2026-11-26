import { Chess, type Move } from 'chess.js';
import { COLOR, LABEL_ORDER, MOVE_LABEL, type Color, type MoveLabel } from '#lib/const.ts';
import { moveAccuracy, gameAccuracy } from './accuracy';
import { epd, type OpeningBook } from './book';
import { classify, moveLoss } from './classify';
import { isSacrifice } from './sacrifice';
import { stmWin, whiteWin, winPercent, type PositionInfo } from './win-chance';

export interface MoveReview {
	ply: number;
	color: Color;
	san: string;
	uci: string;
	from: string;
	to: string;
	fenBefore: string;
	fenAfter: string;
	label: MoveLabel;
	loss: number;
	accuracy: number;
	/** Mover's win % with best play vs after the played move. */
	bestWin: number;
	playedWin: number;
	bestUci?: string;
	bestSan?: string;
	/** Engine's best line from the position before this move, in SAN. */
	bestLine: string[];
}

export interface GameReview {
	moves: MoveReview[];
	positions: PositionInfo[];
	accuracy: { white: number; black: number };
	counts: Record<Color, Record<MoveLabel, number>>;
	opening?: string;
}

const BEST_LINE_LEN = 6;

function pvToSan(fen: string, pv: string[]): string[] {
	const chess = new Chess(fen);
	const out: string[] = [];
	for (const uci of pv.slice(0, BEST_LINE_LEN)) {
		try {
			out.push(chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san);
		} catch {
			break;
		}
	}
	return out;
}

function emptyCounts(): Record<MoveLabel, number> {
	return Object.fromEntries(LABEL_ORDER.map((l) => [l, 0])) as Record<MoveLabel, number>;
}

export interface MoveContext {
	ply: number;
	isBook?: boolean;
	prevMove?: Move;
	/** Expected-points loss of the previous (opponent) move. */
	prevLoss?: number;
}

/** Classify one move from engine evals of the positions before and after it. */
export function reviewMove(mv: Move, before: PositionInfo, after: PositionInfo, ctx: MoveContext): MoveReview {
	const top = before.lines[0];
	const second = before.lines[1];

	const bestWin = top ? winPercent(top) : stmWin(before);
	const isBest = !!top && top.pv[0] === mv.lan;
	const playedWin = isBest ? Math.max(bestWin, 100 - stmWin(after)) : 100 - stmWin(after);
	const secondWin = second ? winPercent(second) : undefined;
	const loss = moveLoss({ bestWin, playedWin, isBest });
	const isBook = !!ctx.isBook;

	const prev = ctx.prevMove;
	const isRecapture = !!prev?.captured && !!mv.captured && prev.to === mv.to;
	// Sac check is costly, only run it when the move could be brilliant.
	const sac = !isBook && loss <= 0.02 && isSacrifice(mv.before, mv.lan);

	const label = classify({
		bestWin,
		playedWin,
		secondWin,
		isBest,
		isBook,
		isSacrifice: sac,
		isRecapture,
		prevOpponentLoss: ctx.prevLoss
	});

	const bestLine = top ? pvToSan(mv.before, top.pv) : [];
	return {
		ply: ctx.ply,
		color: mv.color === 'w' ? COLOR.WHITE : COLOR.BLACK,
		san: mv.san,
		uci: mv.lan,
		from: mv.from,
		to: mv.to,
		fenBefore: mv.before,
		fenAfter: mv.after,
		label,
		loss,
		accuracy: label === MOVE_LABEL.BOOK ? 100 : moveAccuracy(bestWin, playedWin),
		bestWin,
		playedWin,
		bestUci: top?.pv[0],
		bestSan: bestLine[0],
		bestLine
	};
}

/** Turn engine evals of every position into a classified game review. */
export function buildReview(
	history: Move[],
	positions: PositionInfo[],
	opts: { bookPlies?: number; book?: OpeningBook | null } = {}
): GameReview {
	const moves: MoveReview[] = [];
	let inBook = true;
	let opening: string | undefined;

	history.forEach((mv, i) => {
		const bookName = opts.book?.get(epd(mv.after));
		if (bookName) opening = bookName;
		inBook = inBook && (i < (opts.bookPlies ?? 0) || !!bookName);
		moves.push(
			reviewMove(mv, positions[i], positions[i + 1], {
				ply: i + 1,
				isBook: inBook,
				prevMove: history[i - 1],
				prevLoss: moves[i - 1]?.loss
			})
		);
	});

	const counts = { white: emptyCounts(), black: emptyCounts() };
	for (const m of moves) counts[m.color][m.label]++;

	return {
		moves,
		positions,
		accuracy: gameAccuracy(positions.map(whiteWin), moves.map((m) => m.accuracy)),
		counts,
		opening
	};
}
