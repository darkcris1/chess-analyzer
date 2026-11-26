<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import Review from '#lib/components/Review.svelte';
	import SearchForm from '#lib/components/SearchForm.svelte';
	import { STORAGE_KEY } from '#lib/const.ts';

	let pgn = $state<string | null>(null);
	let loaded = $state(false);

	// Runs on mount and on goto('/pgn') from the header search, which reuses this page.
	afterNavigate(() => {
		try {
			pgn = sessionStorage.getItem(STORAGE_KEY.PASTED_PGN);
		} catch {
			pgn = null;
		}
		loaded = true;
	});
</script>

<svelte:head>
	<title>PGN review</title>
</svelte:head>

{#if pgn}
	<Review {pgn} />
{:else if loaded}
	<div class="card empty">
		<p>No PGN to review. Paste one below.</p>
		<SearchForm />
	</div>
{/if}

<style>
	.empty {
		padding: 16px;
		max-width: 640px;
		margin: 0 auto;
	}
</style>
