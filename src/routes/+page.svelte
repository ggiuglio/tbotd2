<script lang="ts">
	import { page } from '$app/state';
	import Home from '$lib/home/Home.svelte';
	import Game from './Game.svelte';

	// The game is played on the map named in ?map=; with none chosen, the home page offers where to start
	let playing = $derived(page.url.searchParams.has('map'));
</script>

{#if playing}
	<Game />
{:else}
	<Home />
{/if}
