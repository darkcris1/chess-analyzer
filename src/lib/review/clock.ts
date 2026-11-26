/** Under this many seconds clocks show tenths and turn red. */
export const LOW_CLOCK_SEC = 20;

const CLK_RE = /\[%clk\s+(\d+):(\d{1,2}):(\d{1,2}(?:\.\d+)?)\]/g;

/** Seconds left on the mover's clock after each ply, or null if the PGN has no full clock data. */
export function parseClocks(pgn: string, plies: number): number[] | null {
	const clocks = [...pgn.matchAll(CLK_RE)].map(([, h, m, s]) => Number(h) * 3600 + Number(m) * 60 + Number(s));
	return clocks.length === plies && plies > 0 ? clocks : null;
}

export interface TimeControl {
	base: number;
	inc: number;
}

/** "600" or "180+2" (seconds). Daily ("1/86400") and unknown ("-") give null. */
export function parseTimeControl(tc: string | undefined): TimeControl | null {
	const m = tc?.match(/^(\d+)(?:\+(\d+))?$/);
	return m ? { base: Number(m[1]), inc: Number(m[2] ?? 0) } : null;
}

/** Seconds each ply took: previous clock of the same side minus this clock, plus increment. */
export function moveTimes(clocks: number[], tc: TimeControl | null): number[] {
	return clocks.map((c, i) => {
		const prev = i >= 2 ? clocks[i - 2] : tc?.base;
		if (prev === undefined) return NaN;
		return Math.max(0, prev - c + (tc?.inc ?? 0));
	});
}

/** Clock face: 1:02:03, 4:05, or 0:09.5 under 20 seconds (like chess clocks). */
export function formatClock(sec: number): string {
	// Round to tenths first so 19.97 shows 0:20, not 0:20.0.
	const s = Math.round(Math.max(0, sec) * 10) / 10;
	const h = Math.floor(s / 3600);
	const m = Math.floor((s % 3600) / 60);
	const r = s % 60;
	if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(Math.floor(r)).padStart(2, '0')}`;
	if (s < LOW_CLOCK_SEC) return `${m}:${r.toFixed(1).padStart(4, '0')}`;
	return `${m}:${String(Math.floor(r)).padStart(2, '0')}`;
}

/** Short "time spent" label: 0.4s, 12s, 1:05. */
export function formatSpent(sec: number): string {
	if (!Number.isFinite(sec)) return '';
	if (sec < 9.95) return `${sec.toFixed(1)}s`;
	if (sec < 59.5) return `${Math.round(sec)}s`;
	return formatClock(Math.round(sec));
}
