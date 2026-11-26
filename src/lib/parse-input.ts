import { GAME_TYPE, INPUT_KIND, type GameType } from './const';

export type ParsedInput =
	| { kind: typeof INPUT_KIND.USER; username: string }
	| { kind: typeof INPUT_KIND.GAME; type: GameType; id: string }
	| { kind: typeof INPUT_KIND.PGN; pgn: string }
	| { kind: typeof INPUT_KIND.INVALID };

const USERNAME_RE = /^[A-Za-z0-9_-]{3,25}$/;

/** chess.com usernames: 3-25 letters, digits, _ or -. */
export function isValidUsername(name: string): boolean {
	return USERNAME_RE.test(name);
}
// Paths on chess.com that are not usernames.
const RESERVED = new Set(['game', 'games', 'analysis', 'play', 'member', 'live', 'daily', 'news', 'puzzles']);

function looksLikePgn(s: string): boolean {
	return /\[\s*\w+\s+"/.test(s) || /^\s*1\.\s*\S+/.test(s);
}

/** Accepts a username, chess.com profile/game URL (any form), or raw PGN. */
export function parseInput(raw: string): ParsedInput {
	const input = raw.trim();
	if (!input) return { kind: INPUT_KIND.INVALID };
	if (looksLikePgn(input)) return { kind: INPUT_KIND.PGN, pgn: input };

	// Strip protocol (catch-all routes can collapse "//" to "/"), www, query and hash.
	const path = input
		.replace(/^https?:\/*/i, '')
		.replace(/^www\./i, '')
		.replace(/[?#].*$/, '')
		.replace(/\/+$/, '');

	const parts = path.split('/').filter(Boolean);
	const host = parts[0]?.toLowerCase();

	if (host === 'chess.com') {
		const rest = parts.slice(1);
		const gameIdx = rest.findIndex((p) => p.toLowerCase() === 'game');
		if (gameIdx !== -1) {
			const type = rest[gameIdx + 1]?.toLowerCase();
			const id = rest[gameIdx + 2];
			// chess.com/game/123 is a live game.
			if (type && /^\d+$/.test(type)) return { kind: INPUT_KIND.GAME, type: GAME_TYPE.LIVE, id: type };
			if ((type === GAME_TYPE.LIVE || type === GAME_TYPE.DAILY) && id && /^\d+$/.test(id)) {
				return { kind: INPUT_KIND.GAME, type, id };
			}
			return { kind: INPUT_KIND.INVALID };
		}
		const name = rest[0]?.toLowerCase() === 'member' ? rest[1] : rest.length === 1 ? rest[0] : undefined;
		if (name && USERNAME_RE.test(name) && !RESERVED.has(name.toLowerCase())) {
			return { kind: INPUT_KIND.USER, username: name.toLowerCase() };
		}
		return { kind: INPUT_KIND.INVALID };
	}

	if (parts.length === 1 && USERNAME_RE.test(parts[0])) {
		return { kind: INPUT_KIND.USER, username: parts[0].toLowerCase() };
	}
	return { kind: INPUT_KIND.INVALID };
}

/** App path that reviews the parsed input, or null for PGN/invalid. */
export function routeFor(parsed: ParsedInput): string | null {
	if (parsed.kind === INPUT_KIND.USER) return `/u/${encodeURIComponent(parsed.username)}`;
	if (parsed.kind === INPUT_KIND.GAME) return `/g/${parsed.type}/${parsed.id}`;
	return null;
}
