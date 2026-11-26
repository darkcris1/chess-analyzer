import { error, json } from '@sveltejs/kit';
import { isValidUsername } from '#lib/parse-input.ts';
import { ChessComError, getRecentGames } from '#lib/server/chesscom.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params, fetch }) => {
	if (!isValidUsername(params.username)) error(400, 'Invalid chess.com username');
	try {
		const games = await getRecentGames(fetch, params.username);
		return json(games, { headers: { 'Cache-Control': 'public, max-age=60' } });
	} catch (e) {
		if (e instanceof ChessComError) error(e.status, e.message);
		throw e;
	}
};
