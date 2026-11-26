import type { GameSummary } from '#lib/chesscom.ts';
import { QUERY_PARAM } from '#lib/const.ts';
import type { PageLoad } from './$types';

// chess.com's public API has no lookup by game id, so we search one player's archive.
export const load: PageLoad = async ({ params, url, fetch }) => {
	const user = url.searchParams.get(QUERY_PARAM.USER);
	if (!user) return { game: null, user: null, message: null };
	const res = await fetch(`/api/game/${params.type}/${params.id}?${QUERY_PARAM.USER}=${encodeURIComponent(user)}`);
	if (!res.ok) {
		const body = await res.json().catch(() => null);
		return { game: null, user, message: (body?.message as string) ?? 'Could not load this game' };
	}
	return { game: (await res.json()) as GameSummary, user, message: null };
};
