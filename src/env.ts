import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	SOURCE_URL: {
		public: true,
		static: true,
		description: "Public repo with this app's source. GPL-3 requires offering it to users.",
		schema: (value) => value || 'https://github.com/darkcris1/chess-analyzer'
	},
	CHESSCOM_CONTACT: {
		description: 'Email or URL added to the User-Agent for api.chess.com, as their API terms ask.',
		schema: (value) => value || undefined
	}
});
