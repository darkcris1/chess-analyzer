export const INPUT_KIND = {
	USER: 'user',
	GAME: 'game',
	PGN: 'pgn',
	INVALID: 'invalid'
} as const;
export type InputKind = (typeof INPUT_KIND)[keyof typeof INPUT_KIND];

export const GAME_TYPE = {
	LIVE: 'live',
	DAILY: 'daily'
} as const;
export type GameType = (typeof GAME_TYPE)[keyof typeof GAME_TYPE];

export const COLOR = {
	WHITE: 'white',
	BLACK: 'black'
} as const;
export type Color = (typeof COLOR)[keyof typeof COLOR];

export const MOVE_LABEL = {
	BRILLIANT: 'brilliant',
	GREAT: 'great',
	BEST: 'best',
	EXCELLENT: 'excellent',
	GOOD: 'good',
	BOOK: 'book',
	INACCURACY: 'inaccuracy',
	MISTAKE: 'mistake',
	MISS: 'miss',
	BLUNDER: 'blunder'
} as const;
export type MoveLabel = (typeof MOVE_LABEL)[keyof typeof MOVE_LABEL];

/** Display name and color per label. */
export const LABEL_META: Record<MoveLabel, { name: string; color: string }> = {
	brilliant: { name: 'Brilliant', color: '#14a3c7' },
	great: { name: 'Great', color: '#6b7fe0' },
	best: { name: 'Best', color: '#4caf50' },
	excellent: { name: 'Excellent', color: '#7cb342' },
	good: { name: 'Good', color: '#8fa37a' },
	book: { name: 'Book', color: '#b08d6a' },
	inaccuracy: { name: 'Inaccuracy', color: '#f2c94c' },
	mistake: { name: 'Mistake', color: '#f2994a' },
	miss: { name: 'Miss', color: '#ec6a5c' },
	blunder: { name: 'Blunder', color: '#d93b30' }
};

export const LABEL_ORDER: MoveLabel[] = [
	MOVE_LABEL.BRILLIANT,
	MOVE_LABEL.GREAT,
	MOVE_LABEL.BEST,
	MOVE_LABEL.EXCELLENT,
	MOVE_LABEL.GOOD,
	MOVE_LABEL.BOOK,
	MOVE_LABEL.INACCURACY,
	MOVE_LABEL.MISTAKE,
	MOVE_LABEL.MISS,
	MOVE_LABEL.BLUNDER
];

export const DEPTH_OPTIONS = [12, 16, 20] as const;
export type Depth = (typeof DEPTH_OPTIONS)[number];
export const DEFAULT_DEPTH: Depth = 16;
export const LOW_END_DEPTH: Depth = 12;

export const STORAGE_KEY = {
	PASTED_PGN: 'chess-analyzer:pgn',
	DEPTH: 'chess-analyzer:depth',
	LAST_USER: 'chess-analyzer:last-user',
	MUTED: 'chess-analyzer:muted'
} as const;

export const STOCKFISH_URL = '/stockfish/stockfish.js';
export const CHESSCOM_USER_AGENT = 'chess-analyzer/0.1 (personal game review tool)';
export const RECENT_GAMES_LIMIT = 20;
/** Monthly archives searched when looking up one game by id. */
export const GAME_SEARCH_MONTHS = 6;

export const QUERY_PARAM = {
	USER: 'user',
	GAME: 'game'
} as const;

export const REVIEW_STATUS = {
	LOADING: 'loading',
	ANALYZING: 'analyzing',
	DONE: 'done',
	ERROR: 'error'
} as const;
export type ReviewStatus = (typeof REVIEW_STATUS)[keyof typeof REVIEW_STATUS];

export const PANEL_TAB = {
	SUMMARY: 'summary',
	MOVES: 'moves'
} as const;
export type PanelTab = (typeof PANEL_TAB)[keyof typeof PANEL_TAB];

export const SITE = {
	NAME: 'Chess Analyzer',
	TAGLINE: 'Free Chess.com Game Review',
	DESCRIPTION:
		'Free, open-source game review for your Chess.com games. Find brilliant moves, blunders, misses and accuracy with Stockfish, right in your browser.',
	OG_IMAGE: '/og.png',
	THEME_COLOR: '#262421'
} as const;

export const SOUND = {
	MOVE: 'move',
	CAPTURE: 'capture',
	CASTLE: 'castle',
	CHECK: 'check',
	PROMOTE: 'promote'
} as const;
export type Sound = (typeof SOUND)[keyof typeof SOUND];
