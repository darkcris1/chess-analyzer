import { STOCKFISH_URL } from '#lib/const.ts';

/** Score from the side to move. Exactly one of cp / mate is set. */
export interface Score {
	cp?: number;
	mate?: number;
}

export interface EngineLine extends Score {
	pv: string[];
	depth: number;
}

export interface PositionEval {
	lines: EngineLine[];
}

/** Thin UCI wrapper around the Stockfish WASM worker. One search at a time. */
export class Stockfish {
	private worker: Worker;
	private listeners = new Set<(line: string) => void>();
	private ready: Promise<void>;
	/** Rejects if the worker fails to load or crashes. */
	private failed: Promise<never>;
	private queue: Promise<unknown> = Promise.resolve();
	private multiPv = 0;

	constructor(url = STOCKFISH_URL) {
		this.worker = new Worker(url);
		this.worker.onmessage = (e: MessageEvent<string>) => {
			for (const fn of this.listeners) fn(String(e.data));
		};
		this.failed = new Promise((_, reject) => {
			this.worker.onerror = (e) => {
				e.preventDefault();
				reject(new Error(e.message || 'Stockfish worker failed to load'));
			};
		});
		this.failed.catch(() => undefined);
		this.ready = Promise.race([this.init(), this.failed]);
	}

	private send(cmd: string) {
		this.worker.postMessage(cmd);
	}

	private waitFor(match: (line: string) => boolean, onLine?: (line: string) => void): Promise<string> {
		return new Promise((resolve) => {
			const fn = (line: string) => {
				onLine?.(line);
				if (match(line)) {
					this.listeners.delete(fn);
					resolve(line);
				}
			};
			this.listeners.add(fn);
		});
	}

	private async init() {
		const ok = this.waitFor((l) => l === 'uciok');
		this.send('uci');
		await ok;
		const ready = this.waitFor((l) => l === 'readyok');
		this.send('isready');
		await ready;
	}

	/** Analyze a FEN to a fixed depth. Calls are serialized. */
	analyze(fen: string, depth: number, multiPv = 2, signal?: AbortSignal): Promise<PositionEval> {
		const run = async (): Promise<PositionEval> => {
			await this.ready;
			// Aborted while queued: a "stop" sent before "go" is ignored by the engine.
			if (signal?.aborted) return { lines: [] };
			if (multiPv !== this.multiPv) {
				this.send(`setoption name MultiPV value ${multiPv}`);
				this.multiPv = multiPv;
			}
			const lines: EngineLine[] = [];
			const done = this.waitFor(
				(l) => l.startsWith('bestmove'),
				(l) => {
					const parsed = parseInfo(l);
					if (parsed) lines[parsed.index] = parsed.line;
				}
			);
			this.send(`position fen ${fen}`);
			this.send(`go depth ${depth}`);
			await Promise.race([done, this.failed]);
			return { lines: lines.filter(Boolean) };
		};
		const p = this.queue.then(run, run);
		this.queue = p.catch(() => undefined);
		return p;
	}

	/** Abort the current search. Pending analyze() resolves with partial lines. */
	stop() {
		this.send('stop');
	}

	destroy() {
		this.listeners.clear();
		this.worker.terminate();
	}
}

/** Parse a UCI "info ... multipv N score ... pv ..." line. */
export function parseInfo(line: string): { index: number; line: EngineLine } | null {
	if (!line.startsWith('info ') || !line.includes(' pv ') || line.includes(' lowerbound') || line.includes(' upperbound')) {
		return null;
	}
	const depth = Number(line.match(/ depth (\d+)/)?.[1] ?? 0);
	const index = Number(line.match(/ multipv (\d+)/)?.[1] ?? 1) - 1;
	const score = line.match(/ score (cp|mate) (-?\d+)/);
	if (!score) return null;
	const pv = line.split(' pv ')[1].trim().split(/\s+/);
	const value = Number(score[2]);
	return {
		index,
		line: score[1] === 'cp' ? { cp: value, pv, depth } : { mate: value, pv, depth }
	};
}
