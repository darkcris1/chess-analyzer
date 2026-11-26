import { error } from '@sveltejs/kit';
import type { GameSummary } from '#lib/chesscom.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, fetch }) => {
	const res = await fetch(`/api/player/${encodeURIComponent(params.username)}/games`);
	if (!res.ok) {
		const body = await res.json().catch(() => null);
		error(res.status, body?.message ?? `Could not load games for ${params.username}`);
	}
	return { username: params.username, games: (await res.json()) as GameSummary[] };
};
