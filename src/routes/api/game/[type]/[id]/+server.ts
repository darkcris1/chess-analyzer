import { error, json } from '@sveltejs/kit';
import { GAME_TYPE, QUERY_PARAM, type GameType } from '#lib/const.ts';
import { isValidUsername } from '#lib/parse-input.ts';
import { ChessComError, findGame } from '#lib/server/chesscom.ts';
import type { RequestHandler } from './$types';

const TYPES: string[] = Object.values(GAME_TYPE);

export const GET: RequestHandler = async ({ params, url, fetch }) => {
	if (!TYPES.includes(params.type) || !/^\d+$/.test(params.id)) error(400, 'Bad game URL');
	const user = url.searchParams.get(QUERY_PARAM.USER);
	if (!user) error(400, 'Username of one of the players is required');
	if (!isValidUsername(user)) error(400, 'Invalid chess.com username');
	try {
		const game = await findGame(fetch, user, params.type as GameType, params.id);
		// Finished games never change.
		return json(game, { headers: { 'Cache-Control': 'public, max-age=86400' } });
	} catch (e) {
		if (e instanceof ChessComError) error(e.status, e.message);
		throw e;
	}
};
