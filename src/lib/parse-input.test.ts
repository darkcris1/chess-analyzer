import { describe, expect, it } from 'vitest';
import { isValidUsername, parseInput, routeFor } from './parse-input';

describe('parseInput', () => {
	it.each([
		['hikaru', 'hikaru'],
		['Hikaru', 'hikaru'],
		['chess.com/hikaru', 'hikaru'],
		['chess.com/member/MagnusCarlsen', 'magnuscarlsen'],
		['https://www.chess.com/member/hikaru?tab=games', 'hikaru'],
		['https:/www.chess.com/member/hikaru/', 'hikaru']
	])('user: %s', (input, username) => {
		expect(parseInput(input)).toEqual({ kind: 'user', username });
	});

	it.each([
		['https://www.chess.com/game/live/123456789', 'live', '123456789'],
		['chess.com/game/daily/987', 'daily', '987'],
		['chess.com/analysis/game/live/555?tab=review', 'live', '555'],
		['www.chess.com/game/42', 'live', '42'],
		['https:/www.chess.com/game/live/77#move=3', 'live', '77']
	])('game: %s', (input, type, id) => {
		expect(parseInput(input)).toEqual({ kind: 'game', type, id });
	});

	it('pgn with headers', () => {
		const pgn = '[Event "x"]\n\n1. e4 e5 *';
		expect(parseInput(pgn)).toEqual({ kind: 'pgn', pgn });
	});

	it('pgn movetext only', () => {
		expect(parseInput('1. e4 e5 2. Nf3').kind).toBe('pgn');
	});

	it.each(['', '   ', 'a', 'chess.com/game/live/abc', 'chess.com/play/online', 'example.com/hikaru'])(
		'invalid: %s',
		(input) => {
			expect(parseInput(input).kind).toBe('invalid');
		}
	);

	it('routeFor', () => {
		expect(routeFor(parseInput('chess.com/hikaru'))).toBe('/u/hikaru');
		expect(routeFor(parseInput('chess.com/game/daily/9'))).toBe('/g/daily/9');
		expect(routeFor(parseInput('1. e4'))).toBeNull();
	});
});

describe('isValidUsername', () => {
	it.each(['hikaru', 'Magnus_Carlsen', 'a-b-c'])('valid: %s', (n) => expect(isValidUsername(n)).toBe(true));
	it.each(['ab', 'a/../x', 'bad name', 'x'.repeat(26), 'javascript:alert(1)'])('invalid: %s', (n) =>
		expect(isValidUsername(n)).toBe(false)
	);
});
