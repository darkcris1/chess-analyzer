<script lang="ts">
	import { page } from '$app/state';
	import { SITE } from '#lib/const.ts';

	let {
		title,
		description = SITE.DESCRIPTION,
		noindex = false,
		canonicalPath
	}: {
		/** Page title without the site name. Omit on the home page. */
		title?: string;
		description?: string;
		/** Private or thin pages (pasted PGN, prompts, errors). */
		noindex?: boolean;
		/** Path (with any needed query) to use instead of the current pathname. */
		canonicalPath?: string;
	} = $props();

	const fullTitle = $derived(title ? `${title} | ${SITE.NAME}` : `${SITE.NAME}: ${SITE.TAGLINE}`);
	// Canonical drops query strings (?game=, ?user=) unless canonicalPath keeps one.
	const canonical = $derived(page.url.origin + (canonicalPath ?? page.url.pathname));
	const image = $derived(page.url.origin + SITE.OG_IMAGE);
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={canonical} />
	{#if noindex}<meta name="robots" content="noindex, follow" />{/if}

	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={SITE.NAME} />
	<meta property="og:title" content={fullTitle} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={image} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="{SITE.NAME}: chess board with move labels and accuracy" />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={fullTitle} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={image} />
</svelte:head>
