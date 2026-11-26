import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

// Vercel sets VERCEL=1 during builds. Pin the Bun runtime: the preset's default build command may run under Node.
const adapter = process.env.VERCEL
	? (await import('@sveltejs/adapter-vercel')).default({ runtime: 'bun1.4.x' })
	: (await import('@sveltejs/adapter-bun')).default();

export default defineConfig({
	plugins: [sveltekit({ adapter })],
	test: { include: ['src/**/*.test.ts'] }
});
