<script lang="ts">
	import '../app.css';
	import { SOURCE_URL } from '$app/env/public';
	import { page } from '$app/state';
	import SearchForm from '#lib/components/SearchForm.svelte';
	import { SITE } from '#lib/const.ts';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
	<meta name="theme-color" content={SITE.THEME_COLOR} />
</svelte:head>

<header class="top">
	<a class="logo" href="/">♞ Chess Analyzer</a>
	{#if page.url.pathname !== '/'}
		<div class="search"><SearchForm compact /></div>
	{/if}
	{#if SOURCE_URL}
		<a class="gh" href={SOURCE_URL} target="_blank" rel="noopener" aria-label="Star Chess Analyzer on GitHub">
			<svg width="20" height="20" viewBox="0 0 16 16" aria-hidden="true">
				<path
					fill="currentColor"
					d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
				/>
			</svg>
			<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
				<path fill="#f2c94c" d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z" />
			</svg>
			<span>Star</span>
		</a>
	{/if}
</header>

<main>
	{@render children()}
</main>

<footer class="foot">
	<p>Not affiliated with Chess.com. Game data from the Chess.com public API.</p>
	<p>
		<a href="/credits">Credits and licenses</a>
		{#if SOURCE_URL}· <a href={SOURCE_URL} rel="noopener">Source code (GPL-3.0)</a>{/if}
	</p>
</footer>

<style>
	.top {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 12px;
		padding: 10px var(--gutter);
		background: var(--bg-raised);
		border-bottom: 1px solid var(--border);
	}

	.logo {
		color: var(--text);
		text-decoration: none;
		font-weight: 800;
		font-size: 18px;
		min-height: 44px;
		display: flex;
		align-items: center;
	}

	.gh {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 44px;
		padding: 0 14px;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--bg);
		color: var(--text);
		font-weight: 700;
		text-decoration: none;
		margin-left: auto;
	}

	.gh:hover {
		background: var(--bg-hover);
	}

	.search + .gh {
		margin-left: 0;
	}

	.search {
		flex: 1 1 280px;
		max-width: 560px;
		margin-left: auto;
	}

	.foot {
		max-width: 1200px;
		margin: 0 auto;
		padding: 16px var(--gutter) 32px;
		border-top: 1px solid var(--border);
		color: var(--text-muted);
		font-size: 14px;
		text-align: center;
	}

	.foot p {
		margin: 4px 0;
	}

	.foot a {
		display: inline-block;
		min-height: 44px;
		line-height: 44px;
	}

	main {
		max-width: 1200px;
		margin: 0 auto;
		padding: 16px var(--gutter) 32px;
	}

	@media (max-width: 699px) {
		.top {
			gap: 8px;
		}

		.search {
			order: 3;
			flex-basis: 100%;
			max-width: none;
			margin-left: 0;
		}

		.search + .gh {
			margin-left: auto;
		}

		main {
			padding-top: 8px;
		}
	}
</style>
