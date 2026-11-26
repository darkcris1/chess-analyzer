// Uses only chess.com's documented Published-Data API (api.chess.com/pub).
import { CHESSCOM_CONTACT } from '$app/env/private';
import type { GameSummary, PlayerSide } from '#lib/chesscom.ts';
import { CHESSCOM_USER_AGENT, GAME_TYPE, GAME_SEARCH_MONTHS, RECENT_GAMES_LIMIT, type GameType } from '#lib/const.ts';

interface ApiGame {
	url: string;
	pgn?: string;
	time_control: string;
	time_class: string;
	end_time: number;
	rated: boolean;
	rules: string;
	white: PlayerSide;
	black: PlayerSide;
}

export class ChessComError extends Error {
	constructor(
		message: string,
		public status: number
	) {
		super(message);
	}
}

type Fetch = typeof fetch;

const ARCHIVE_PREFIX = 'https://api.chess.com/pub/player/';

// chess.com asks API clients to say who they are and how to reach them.
const USER_AGENT = CHESSCOM_CONTACT ? `${CHESSCOM_USER_AGENT} (${CHESSCOM_CONTACT})` : CHESSCOM_USER_AGENT;

async function getJson<T>(fetchFn: Fetch, url: string): Promise<T> {
	const res = await fetchFn(url, { headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' } });
	if (res.status === 404) throw new ChessComError('Not found on chess.com', 404);
	if (res.status === 429) throw new ChessComError('chess.com rate limit hit, try again in a minute', 429);
	if (!res.ok) throw new ChessComError(`chess.com returned ${res.status}`, 502);
	return (await res.json()) as T;
}

function toSummary(g: ApiGame): GameSummary | null {
	// Skip variants (chess960, bughouse...) and games without PGN.
	if (g.rules !== 'chess' || !g.pgn) return null;
	// Anchored: the URL ends up in an <a href>, so never let javascript: or other hosts through.
	const m = g.url.match(/^https:\/\/www\.chess\.com\/game\/(live|daily)\/(\d+)$/);
	if (!m) return null;
	return {
		id: m[2],
		type: m[1] === GAME_TYPE.DAILY ? GAME_TYPE.DAILY : GAME_TYPE.LIVE,
		url: g.url,
		pgn: g.pgn,
		white: { username: g.white.username, rating: g.white.rating, result: g.white.result },
		black: { username: g.black.username, rating: g.black.rating, result: g.black.result },
		timeClass: g.time_class,
		timeControl: g.time_control,
		endTime: g.end_time,
		rated: g.rated
	};
}

async function getMonth(fetchFn: Fetch, url: string): Promise<GameSummary[]> {
	const data = await getJson<{ games: ApiGame[] }>(fetchFn, url);
	return data.games.map(toSummary).filter((g): g is GameSummary => g !== null);
}

/** Monthly archive URLs for a player, newest first. */
async function getArchives(fetchFn: Fetch, username: string): Promise<string[]> {
	const { archives } = await getJson<{ archives: string[] }>(
		fetchFn,
		`https://api.chess.com/pub/player/${encodeURIComponent(username.toLowerCase())}/games/archives`
	);
	// Only follow archive URLs on the API host (no SSRF via a tampered response).
	return archives.filter((u) => u.startsWith(ARCHIVE_PREFIX)).reverse();
}

/** Newest games first, read from the last 1-2 monthly archives. */
export async function getRecentGames(fetchFn: Fetch, username: string, limit = RECENT_GAMES_LIMIT): Promise<GameSummary[]> {
	const games: GameSummary[] = [];
	// Serial requests: chess.com rate-limits parallel calls.
	for (const url of (await getArchives(fetchFn, username)).slice(0, 2)) {
		games.push(...(await getMonth(fetchFn, url)));
		if (games.length >= limit) break;
	}
	return games.sort((a, b) => b.endTime - a.endTime).slice(0, limit);
}

/** Find one game by id in a player's recent monthly archives. */
export async function findGame(fetchFn: Fetch, username: string, type: GameType, id: string): Promise<GameSummary> {
	for (const url of (await getArchives(fetchFn, username)).slice(0, GAME_SEARCH_MONTHS)) {
		const hit = (await getMonth(fetchFn, url)).find((g) => g.id === id && g.type === type);
		if (hit) return hit;
	}
	throw new ChessComError(
		`Game not found in ${username}'s last ${GAME_SEARCH_MONTHS} months of games. Check the username or paste the PGN.`,
		404
	);
}
