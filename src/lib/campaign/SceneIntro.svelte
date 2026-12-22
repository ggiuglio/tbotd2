<script lang="ts">
	import { goto } from '$app/navigation';
	import { mapUrl, startScene } from '$lib/state/level';
	import { findScene } from './campaigns';
	import type { SceneRef } from './types';

	// A scene before it is played: its name, its description and who plays it. Play loads its level and starts it

	let { campaign, scene: id }: { campaign: string; scene: string } = $props();

	let ref = $derived<SceneRef>({ campaign, scene: id });
	let found = $derived(findScene(ref));
	let scene = $derived(found?.scene);

	// The description is plain text, paragraphs separated by a blank line
	function paragraphs(text: string): string[] {
		return text
			.split(/\n\s*\n/)
			.map((p) => p.trim())
			.filter(Boolean);
	}

	// The game page shows the map the level starts on, already in place: see startScene()
	function play() {
		goto(`/${mapUrl(startScene(ref))}`);
	}
</script>

<svelte:head>
	<title>{scene?.name ?? 'Scene'}</title>
</svelte:head>

<main class="ink min-h-screen bg-[#efe6cf] px-4 py-10">
	<div class="mx-auto flex max-w-3xl flex-col gap-8">
		<a
			class="w-max text-lg underline decoration-2 underline-offset-4 hover:opacity-60"
			href="/campaigns/{encodeURIComponent(campaign)}">‹ Campaign</a
		>

		{#if !scene}
			<p class="text-xl">There is no such scene.</p>
		{:else}
			<section class="paper flex flex-col gap-5 px-6 py-6 sm:px-8">
				<header>
					<h1 class="text-4xl font-bold">{scene.name}</h1>
					<p class="opacity-70">{found?.characters.map((c) => c.name).join(', ')}</p>
				</header>

				<div class="flex flex-col gap-3 text-lg">
					{#each paragraphs(scene.description) as paragraph, i (i)}
						<p>{paragraph}</p>
					{/each}
				</div>

				<button class="play self-end" onclick={play}>Play</button>
			</section>
		{/if}
	</div>
</main>

<style>
	.play {
		padding: 8px 32px;
		font-size: 1.5rem;
		font-weight: 700;
		white-space: nowrap;
		border: 2px solid #2b2b3a;
		border-radius: 12px 6px 14px 5px / 6px 14px 5px 12px;
	}
	.play:hover {
		background: rgba(31, 42, 92, 0.08);
	}
</style>
