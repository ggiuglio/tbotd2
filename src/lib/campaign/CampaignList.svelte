<script lang="ts">
	import { listCampaigns } from '$lib/mocks';

	// The campaigns to choose from, each opening its own page with its chapters: free play is one of them, the starting
	// party in Waterdeep, with no story

	const campaigns = listCampaigns();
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
	</div>
</main>
