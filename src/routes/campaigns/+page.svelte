<script lang="ts">
	import { goto } from '$app/navigation';
	import { campaigns } from '$lib/mocks/campaigns';
	import { levelUrl, startFreePlay } from '$lib/state/level';

	// The campaigns to choose from, each opening its own page with its chapters and scenes, and free play: the starting
	// party in Waterdeep, with no story

	function freePlay() {
		goto(`/${levelUrl(startFreePlay())}`);
	}
</script>

<svelte:head>
	<title>Campaigns</title>
</svelte:head>

<main class="ink min-h-screen bg-[#efe6cf] px-4 py-10">
	<div class="mx-auto flex max-w-2xl flex-col gap-6">
		<header class="flex items-baseline justify-between gap-4">
			<h1 class="text-4xl font-bold">Campaigns</h1>
			<a class="text-lg underline decoration-2 underline-offset-4 hover:opacity-60" href="/">Back to the game</a>
		</header>

		<ul class="flex flex-col gap-4">
			{#each campaigns as campaign (campaign.id)}
				<li>
					<a class="paper block px-6 py-4 hover:bg-[#f7efd6]" href="/campaigns/{campaign.id}">
						<h2 class="text-2xl font-bold">{campaign.name}</h2>
						<p class="opacity-70">
							{campaign.chapters.length}
							{campaign.chapters.length === 1 ? 'chapter' : 'chapters'}:
							{campaign.chapters.map((c) => c.name).join(', ')}
						</p>
					</a>
				</li>
			{/each}
		</ul>

		<button class="paper px-6 py-4 text-left hover:bg-[#f7efd6]" onclick={freePlay}>
			<span class="block text-2xl font-bold">Free play</span>
			<span class="opacity-70">A party of adventurers in Waterdeep, with no story to follow</span>
		</button>
	</div>
</main>
