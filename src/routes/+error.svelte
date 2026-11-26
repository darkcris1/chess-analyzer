<script lang="ts">
	import { page } from '$app/state';
	import Seo from '#lib/components/Seo.svelte';
</script>

<Seo title="Error {page.status}" noindex />

<div class="card err">
	<h1>{page.status}</h1>
	<p>{page.error?.message}</p>
	<a href="/">Back to start</a>
</div>

<style>
	.err {
		max-width: 560px;
		margin: 32px auto;
		padding: 20px;
		text-align: center;
	}

	h1 {
		margin: 0 0 8px;
	}
</style>
