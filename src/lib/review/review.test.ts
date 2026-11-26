import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { moveAccuracy, gameAccuracy } from './accuracy';
import { bookPliesFromEcoUrl } from './book';
import { buildReview } from './build-review';
import { classify, type ClassifyInput } from './classify';
import { isSacrifice } from './sacrifice';
import { evalText, winPercent, type PositionInfo } from './win-chance';

const base: ClassifyInput = {
	bestWin: 60,
	playedWin: 60,
	isBest: false,
	isBook: false,
	isSacrifice: false,
	isRecapture: false
};

describe('winPercent', () => {
	it('0cp is 50%', () => expect(winPercent({ cp: 0 })).toBeCloseTo(50));
	it('is symmetric', () => expect(winPercent({ cp: 300 }) + winPercent({ cp: -300 })).toBeCloseTo(100));
	it('mate', () => {
		expect(winPercent({ mate: 3 })).toBe(100);
		expect(winPercent({ mate: -1 })).toBe(0);
	});
});

describe('classify', () => {
	it('book wins over everything', () => expect(classify({ ...base, isBook: true, playedWin: 0 })).toBe('book'));
	it('best', () => expect(classify({ ...base, isBest: true })).toBe('best'));
	it.each([
		[59, 'excellent'],
		[57, 'good'],
		[52, 'inaccuracy'],
		[45, 'mistake'],
		[30, 'blunder']
	])('playedWin %d -> %s', (playedWin, label) => {
		expect(classify({ ...base, playedWin })).toBe(label);
	});
	it('great: only move', () => expect(classify({ ...base, isBest: true, secondWin: 30 })).toBe('great'));
	it('no great on recapture', () =>
		expect(classify({ ...base, isBest: true, secondWin: 30, isRecapture: true })).toBe('best'));
	it('brilliant: sound sacrifice', () => expect(classify({ ...base, isBest: true, isSacrifice: true })).toBe('brilliant'));
	it('no brilliant when already crushing', () =>
		expect(classify({ ...base, bestWin: 98, playedWin: 98, isBest: true, isSacrifice: true, secondWin: 95 })).toBe('best'));
	it('no brilliant when losing after', () =>
		expect(classify({ ...base, bestWin: 30, playedWin: 30, isBest: true, isSacrifice: true })).toBe('best'));
	it('miss after opponent blunder', () =>
		expect(classify({ ...base, bestWin: 90, playedWin: 60, prevOpponentLoss: 0.4 })).toBe('miss'));
	it('blunder stays blunder if now losing', () =>
		expect(classify({ ...base, bestWin: 90, playedWin: 20, prevOpponentLoss: 0.4 })).toBe('blunder'));
});

describe('accuracy', () => {
	it('perfect move ~100', () => expect(moveAccuracy(60, 60)).toBe(100));
	it('huge drop ~0', () => expect(moveAccuracy(100, 0)).toBe(0));
	it('monotonic', () => expect(moveAccuracy(60, 50)).toBeGreaterThan(moveAccuracy(60, 40)));
	it('game accuracy splits sides', () => {
		const acc = gameAccuracy([50, 50, 50, 50, 50], [100, 50, 100, 50]);
		expect(acc.white).toBeCloseTo(100);
		expect(acc.black).toBeCloseTo(50);
	});
});

describe('isSacrifice', () => {
	it('Bxf7+ with bishop hanging is a sac', () => {
		// 1.e4 e5 2.Bc4 Nc6, Bxf7+ leaves bishop to Kxf7.
		expect(isSacrifice('r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq - 2 3', 'c4f7')).toBe(true);
	});
	it('quiet developing move is not a sac', () => {
		expect(isSacrifice('rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2', 'b8c6')).toBe(false);
	});
	it('queen left to Bc8xg4 is a sac, Qh5 is not', () => {
		const fen = 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
		expect(isSacrifice(fen, 'd1h5')).toBe(false);
		expect(isSacrifice(fen, 'd1g4')).toBe(true);
	});
});

describe('bookPliesFromEcoUrl', () => {
	it.each([
		['https://www.chess.com/openings/Queens-Pawn-Opening-Chigorin-Variation-2...Nf6-3.Bf4-a6-4.e3', 7],
		['https://www.chess.com/openings/Sicilian-Defense-Najdorf-Variation-6.Be3', 11],
		['https://www.chess.com/openings/Italian-Game-3...Bc5-4.O-O-Nf6', 8],
		['https://www.chess.com/openings/Sicilian-Defense', 0],
		[undefined, 0]
	])('%s -> %d', (url, plies) => expect(bookPliesFromEcoUrl(url)).toBe(plies));
});

describe('evalText', () => {
	const pos = (turn: 'w' | 'b', line: { cp?: number; mate?: number }): PositionInfo => ({
		fen: '',
		turn,
		lines: [{ ...line, pv: [], depth: 1 }]
	});
	it('flips for black to move', () => expect(evalText(pos('b', { cp: 150 }))).toBe('-1.5'));
	it('mate', () => expect(evalText(pos('w', { mate: 2 }))).toBe('M2'));
	it('checkmate result', () => expect(evalText({ fen: '', turn: 'b', terminal: 'checkmate', lines: [] })).toBe('1-0'));
});

describe('buildReview', () => {
	it('classifies a scholar mate blunder', () => {
		const chess = new Chess();
		chess.loadPgn('1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7#');
		const history = chess.history({ verbose: true });
		// Fake evals: fine until 3...Nf6 which allows mate in 1.
		const fens = [history[0].before, ...history.map((m) => m.after)];
		const best = ['e2e4', 'e7e5', 'd1h5', 'b8c6', 'f1c4', 'g7g6', 'h5f7'];
		const positions: PositionInfo[] = fens.map((fen, i) => ({
			fen,
			turn: fen.split(' ')[1] as 'w' | 'b',
			terminal: i === fens.length - 1 ? 'checkmate' : undefined,
			lines: i === fens.length - 1 ? [] : [{ cp: 20, pv: [best[i]], depth: 10 }]
		}));
		positions[6].lines = [{ mate: 1, pv: ['h5f7'], depth: 10 }];
		const review = buildReview(history, positions);
		expect(review.moves[5].label).toBe('blunder');
		expect(review.moves[6].label).toBe('best');
		expect(review.counts.black.blunder).toBe(1);
		expect(review.accuracy.white).toBeGreaterThan(review.accuracy.black);
	});
});
