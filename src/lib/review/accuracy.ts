/** Per-move accuracy 0-100 from mover's win % before/after (lichess formula). */
export function moveAccuracy(winBefore: number, winAfter: number): number {
	const drop = Math.max(0, winBefore - winAfter);
	const raw = 103.1668100711649 * Math.exp(-0.04354415386753951 * drop) - 3.166924740191411 + 1;
	return Math.max(0, Math.min(100, raw));
}

function stdDev(xs: number[]): number {
	const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
	return Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / xs.length);
}

/**
 * Game accuracy per side: mean of volatility-weighted mean and harmonic mean (lichess method).
 * @param whiteWins White win % per position, length = moves + 1.
 * @param accuracies Per-move accuracy, index 0 = White's first move.
 */
export function gameAccuracy(whiteWins: number[], accuracies: number[]): { white: number; black: number } {
	const n = accuracies.length;
	const window = Math.max(2, Math.min(8, Math.floor(n / 10)));
	const weights = accuracies.map((_, i) => {
		const start = Math.max(0, Math.min(i, n - window));
		const slice = whiteWins.slice(start, start + window + 1);
		return Math.max(0.5, Math.min(12, stdDev(slice)));
	});

	const side = (parity: 0 | 1) => {
		const idx = accuracies.map((_, i) => i).filter((i) => i % 2 === parity);
		if (!idx.length) return 0;
		const wSum = idx.reduce((a, i) => a + weights[i], 0);
		const weighted = idx.reduce((a, i) => a + accuracies[i] * weights[i], 0) / wSum;
		const harmonic = idx.length / idx.reduce((a, i) => a + 1 / Math.max(1, accuracies[i]), 0);
		return (weighted + harmonic) / 2;
	};
	return { white: side(0), black: side(1) };
}
