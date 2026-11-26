// Copy the single-thread lite Stockfish build into static/ so the browser can load it as a Worker.
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// adapter-bun needs Bun 1.4+; fail early with a clear message (package.json engines is not enforced).
const [major, minor] = (globalThis.Bun?.version ?? '0.0').split('.').map(Number);
if (major < 1 || (major === 1 && minor < 4)) {
	console.error(`[chess-analyzer] Bun 1.4+ required, found ${globalThis.Bun?.version ?? 'none (use bun install)'}`);
	process.exit(1);
}

const root = 'node_modules/stockfish';
const out = 'static/stockfish';

function walk(dir) {
	return readdirSync(dir).flatMap((name) => {
		const p = join(dir, name);
		return statSync(p).isDirectory() ? walk(p) : [p];
	});
}

if (!existsSync(root)) process.exit(0);
const files = walk(root);
const js = files.find((f) => /lite-single.*\.js$/.test(f));
const wasm = files.find((f) => /lite-single.*\.wasm$/.test(f));
if (!js || !wasm) {
	console.warn('[copy-stockfish] lite-single build not found in', root);
	process.exit(0);
}
mkdirSync(out, { recursive: true });
copyFileSync(js, join(out, 'stockfish.js'));
copyFileSync(wasm, join(out, 'stockfish.wasm'));
// GPL-3: ship the license and authors next to the engine we serve.
for (const f of ['Copying.txt', 'AUTHORS']) {
	if (existsSync(join(root, f))) copyFileSync(join(root, f), join(out, f));
}
console.log('[copy-stockfish] copied', js, wasm);
