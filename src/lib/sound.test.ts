import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { soundFor } from './sound';

function lastMove(fen: string | undefined, san: string) {
	const c = fen ? new Chess(fen) : new Chess();
	return c.move(san);
}

describe('soundFor', () => {
	it('quiet move', () => expect(soundFor(lastMove(undefined, 'e4'))).toBe('move'));
	it('capture', () =>
		expect(soundFor(lastMove('rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', 'exd5'))).toBe('capture'));
	it('castle', () =>
		expect(soundFor(lastMove('r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', 'O-O'))).toBe('castle'));
	it('check beats capture', () =>
		expect(soundFor(lastMove('r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq - 2 3', 'Bxf7+'))).toBe('check'));
	it('promotion', () => expect(soundFor(lastMove('8/P7/8/8/8/8/8/k6K w - - 0 1', 'a8=N'))).toBe('promote'));
});
