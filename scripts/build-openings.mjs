// Build static/openings.json (EPD -> opening name) from lichess chess-openings (CC0).
import { writeFileSync } from 'node:fs';
import { Chess } from 'chess.js';

const BASE = 'https://raw.githubusercontent.com/lichess-org/chess-openings/master';
const out = {};

for (const file of ['a', 'b', 'c', 'd', 'e']) {
	const res = await fetch(`${BASE}/${file}.tsv`);
	if (!res.ok) throw new Error(`${file}.tsv: HTTP ${res.status}`);
	const rows = (await res.text()).trim().split('\n').slice(1);
	for (const row of rows) {
		const [eco, name, pgn] = row.split('\t');
		const chess = new Chess();
		chess.loadPgn(pgn);
		const epd = chess.fen().split(' ').slice(0, 4).join(' ');
		out[epd] = `${eco} ${name}`;
	}
}

writeFileSync('static/openings.json', JSON.stringify(out));
console.log(`[openings] wrote ${Object.keys(out).length} positions`);
