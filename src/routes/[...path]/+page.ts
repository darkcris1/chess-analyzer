import { error, redirect } from '@sveltejs/kit';
import { parseInput, routeFor } from '#lib/parse-input.ts';
import type { PageLoad } from './$types';

// Makes "<site>/chess.com/<username>" and "<site>/https://www.chess.com/game/live/<id>" work.
export const load: PageLoad = ({ params }) => {
	const route = routeFor(parseInput(params.path));
	if (route) redirect(307, route);
	error(404, 'Could not find a chess.com username or game in this URL.');
};
