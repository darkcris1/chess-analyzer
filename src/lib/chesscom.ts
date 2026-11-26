// Types shared by client and server. Fetching lives in #lib/server/chesscom.ts.
import type { GameType } from './const.ts';

export interface PlayerSide {
	username: string;
	rating: number;
	result: string;
}

export interface GameSummary {
	id: string;
	type: GameType;
	url: string;
	pgn: string;
	white: PlayerSide;
	black: PlayerSide;
	timeClass: string;
	timeControl: string;
	endTime: number;
	rated: boolean;
}
