<script lang="ts">
	import { SOURCE_URL } from '$app/env/public';
	import { page } from '$app/state';
	import SearchForm from '#lib/components/SearchForm.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { SITE } from '#lib/const.ts';

	const origin = $derived(page.url.origin);

	const FEATURES = [
		['Every move labelled', 'Brilliant, Great, Best, Excellent, Good, Book, Inaccuracy, Mistake, Miss and Blunder.'],
		['Accuracy for both players', 'See how close each side played to the engine, plus an eval bar and eval graph.'],
		['Explore your own lines', 'Move the pieces to try ideas. Each move you play gets analyzed and labelled.'],
		['Private and free', 'Stockfish runs in your browser. No account, no ads, no tracking. Open source.']
	] as const;

	const FAQ = [
		[
			'Is Chess Analyzer free?',
			'Yes. It is free and open source (GPL-3.0). The Stockfish engine runs in your browser, so there is no account and no limit on reviews.'
		],
		[
			'How do I review my Chess.com games?',
			'Type your Chess.com username, paste a game link or a PGN, and press Analyze. You can also put this site in front of a Chess.com link, for example /chess.com/your-username.'
		],
		[
			'How are brilliant moves and blunders decided?',
			'Stockfish compares your chance of winning after your move with the best move. Small losses count as Excellent or Good, bigger ones as Inaccuracy, Mistake or Blunder. A Brilliant move is a strong sacrifice that keeps your position good.'
		],
		[
			'Why is my accuracy different from Chess.com?',
			"Chess.com's Game Review model is private. This app uses its own published method, so labels and accuracy are close but not identical."
		],
		[
			'Is this affiliated with Chess.com?',
			'No. It is an independent project that reads games from the public Chess.com API.'
		]
	] as const;

	// JSON-LD for rich results. Escape "<" so content can never close the script tag.
	const jsonLd = $derived(
		JSON.stringify([
			{
				'@context': 'https://schema.org',
				'@type': 'WebApplication',
				name: SITE.NAME,
				url: origin + '/',
				description: SITE.DESCRIPTION,
				applicationCategory: 'GameApplication',
				operatingSystem: 'Any (web browser)',
				offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
				isAccessibleForFree: true,
				license: 'https://www.gnu.org/licenses/gpl-3.0.html',
				...(SOURCE_URL ? { codeRepository: SOURCE_URL } : {})
			},
			{
				'@context': 'https://schema.org',
				'@type': 'FAQPage',
				mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))
			}
		]).replace(/</g, '\\u003c')
	);
</script>

<Seo />

<svelte:head>
	{@html `<script type="application/ld+json">${jsonLd}</script>`}
</svelte:head>

<section class="hero">
	<h1>Free Chess.com game review</h1>
	<p class="sub">Find your brilliant moves, blunders, misses and accuracy. Stockfish runs right in your browser.</p>
	<SearchForm />
</section>

<section class="features" aria-labelledby="features-h">
	<h2 id="features-h" class="visually-hidden">Features</h2>
	{#each FEATURES as [name, text] (name)}
		<div class="feature card">
			<h3>{name}</h3>
			<p>{text}</p>
		</div>
	{/each}
</section>

<section class="tips card">
	<h2>Shortcut URLs</h2>
	<p>Put this site in front of a Chess.com profile or game link:</p>
	<ul>
		<li><code>{origin}/chess.com/<em>username</em></code> reviews their latest game</li>
		<li><code>{origin}/chess.com/game/live/<em>id</em></code> reviews that game (asks whose game it is once)</li>
		<li><code>{origin}/https://www.chess.com/game/live/<em>id</em></code> works too</li>
	</ul>
</section>

<section class="faq card" aria-labelledby="faq-h">
	<h2 id="faq-h">Frequently asked questions</h2>
	{#each FAQ as [q, a] (q)}
		<details>
			<summary>{q}</summary>
			<p>{a}</p>
		</details>
	{/each}
</section>

<style>
	.features {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
		gap: 12px;
		max-width: 960px;
		margin: 0 auto 24px;
	}

	.feature {
		padding: 14px 16px;
	}

	.feature h3 {
		margin: 0 0 4px;
		font-size: 16px;
	}

	.feature p {
		margin: 0;
		color: var(--text-muted);
		font-size: 15px;
	}

	.faq {
		max-width: 640px;
		margin: 24px auto 0;
		padding: 16px 20px;
	}

	.faq summary {
		cursor: pointer;
		padding: 11px 0;
		font-weight: 700;
	}

	.faq details p {
		margin: 0 0 12px;
		color: var(--text-muted);
	}

	.hero {
		max-width: 640px;
		margin: 24px auto 32px;
		text-align: center;
	}

	h1 {
		font-size: clamp(26px, 5vw, 40px);
		margin: 0 0 8px;
	}

	.sub {
		color: var(--text-muted);
		margin: 0 0 20px;
	}

	.tips {
		max-width: 640px;
		margin: 0 auto;
		padding: 16px 20px;
	}

	h2 {
		font-size: 18px;
		margin: 0 0 8px;
	}

	ul {
		padding-left: 20px;
		margin: 8px 0 0;
	}

	li {
		margin: 6px 0;
	}

	code {
		overflow-wrap: anywhere;
		background: var(--bg);
		padding: 2px 6px;
		border-radius: 4px;
		font-size: 14px;
	}
</style>
