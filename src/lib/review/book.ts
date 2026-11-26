/** Position key without move counters, used to match opening positions. */
export function epd(fen: string): string {
	return fen.split(' ').slice(0, 4).join(' ');
}

/**
 * Number of book plies encoded in chess.com's ECOUrl header,
 * e.g. ".../Queens-Pawn-Opening-Chigorin-Variation-2...Nf6-3.Bf4-a6-4.e3" gives 7.
 */
export function bookPliesFromEcoUrl(ecoUrl: string | undefined): number {
	if (!ecoUrl) return 0;
	const slug = (ecoUrl.split('/').pop() ?? '').replace(/O-O-O/g, 'OOO').replace(/O-O/g, 'OO');
	const re = /(\d+)\.(\.\.)?/g;
	let last: RegExpExecArray | null = null;
	for (let m = re.exec(slug); m; m = re.exec(slug)) last = m;
	if (!last) return 0;
	const moveNo = Number(last[1]);
	const ply = (moveNo - 1) * 2 + (last[2] ? 2 : 1);
	// Moves after the last numbered one, e.g. "3.Bf4-a6" adds a6.
	const extra = slug.slice(last.index + last[0].length).split('-').filter(Boolean).length - 1;
	return ply + Math.max(0, extra);
}

export interface OpeningBook {
	get(epd: string): string | undefined;
}

let bookPromise: Promise<OpeningBook | null> | null = null;

/** Lazy-load static/openings.json (built by `npm run openings`). Null when missing. */
export function loadOpeningBook(fetchFn: typeof fetch = fetch): Promise<OpeningBook | null> {
	bookPromise ??= fetchFn('/openings.json')
		.then((r) => (r.ok ? (r.json() as Promise<Record<string, string>>) : Promise.reject(new Error(String(r.status)))))
		.then((data) => ({ get: (k: string) => data[k] }))
		.catch(() => {
			// Forget the failure so the next review retries.
			bookPromise = null;
			return null;
		});
	return bookPromise;
}
