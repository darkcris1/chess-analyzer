import { describe, expect, it } from 'vitest';
import { formatClock, formatSpent, moveTimes, parseClocks, parseTimeControl } from './clock';

const PGN = `[TimeControl "180+2"]

1. e4 {[%clk 0:03:01.5]} 1... e5 {[%clk 0:02:59.9]} 2. Nf3 {[%clk 0:02:55.1]} 2... Nc6 {[%clk 0:02:58]} *`;

describe('parseClocks', () => {
	it('reads every clock in order', () => expect(parseClocks(PGN, 4)).toEqual([181.5, 179.9, 175.1, 178]));
	it('null when count does not match plies', () => expect(parseClocks(PGN, 5)).toBeNull());
	it('null without clocks', () => expect(parseClocks('1. e4 e5 *', 2)).toBeNull());
});

describe('parseTimeControl', () => {
	it.each([
		['600', { base: 600, inc: 0 }],
		['180+2', { base: 180, inc: 2 }],
		['1/86400', null],
		['-', null],
		[undefined, null]
	])('%s', (tc, out) => expect(parseTimeControl(tc)).toEqual(out));
});

describe('moveTimes', () => {
	it('uses base for first moves and adds increment', () => {
		const t = moveTimes([181.5, 179.9, 175.1, 178], { base: 180, inc: 2 });
		expect(t[0]).toBeCloseTo(0.5);
		expect(t[1]).toBeCloseTo(2.1);
		expect(t[2]).toBeCloseTo(8.4);
		expect(t[3]).toBeCloseTo(3.9);
	});
	it('NaN for first moves without time control', () => expect(moveTimes([100, 90], null).every(Number.isNaN)).toBe(true));
});

describe('format', () => {
	it.each([
		[3723, '1:02:03'],
		[245, '4:05'],
		[9.5, '0:09.5'],
		[0, '0:00.0'],
		[19.97, '0:20']
	])('clock %s', (s, out) => expect(formatClock(s)).toBe(out));
	it.each([
		[0.4, '0.4s'],
		[12.3, '12s'],
		[59.6, '1:00'],
		[65, '1:05']
	])('spent %s', (s, out) => expect(formatSpent(s)).toBe(out));
});
