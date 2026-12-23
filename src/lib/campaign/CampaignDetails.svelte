<script lang="ts">
	import { goto } from '$app/navigation';
	import { loadCampaign } from '$lib/mocks';
	import { settingsStore } from '$lib/state/settings.svelte';
	import { campaignCharacters, sceneUrl } from './campaigns';

	// A campaign, by its id: its chapters in order, each with its intro and its team. The scenes are not
	// shown: they are played in order, and the campaign starts from the first. In test mode (see the settings)
	// each chapter lists its scenes, with a link to the page that introduces each, to play it straight away

	let { id }: { id: string } = $props();

	let campaign = $derived(loadCampaign(id));

	// Intros are plain text, paragraphs separated by a blank line
	function paragraphs(text: string): string[] {
		return text.split(/\n\s*\n/).map((p) => p.trim());
	}

	function names(ids: string[]): string {
		return campaign ? campaignCharacters(campaign, ids).map((c) => c.name).join(', ') : '';
	}

	// From the first scene of the first chapter: the page that introduces it comes up, see SceneIntro
	function start() {
		const first = campaign?.chapters[0]?.scenes[0];
		if (!campaign || !first) return;
		goto(sceneUrl({ campaign: campaign.id, scene: first.id }));
	}
</script>

<svelte:head>
	<title>{campaign?.name ?? 'Campaign'}</title>
</svelte:head>

<main class="ink min-h-screen bg-[#efe6cf] px-4 py-10">
	<div class="mx-auto flex max-w-3xl flex-col gap-8">
		<a class="w-max text-lg underline decoration-2 underline-offset-4 hover:opacity-60" href="/campaigns">‹ Campaigns</a>

		{#if !campaign}
			<p class="text-xl">There is no such campaign.</p>
		{:else}
			<div class="flex flex-wrap items-center justify-between gap-4">
				<h1 class="text-5xl font-bold">{campaign.name}</h1>
				<button class="action start" onclick={start}>Start</button>
			</div>

			{#each campaign.chapters as chapter, index (chapter.id)}
				<section class="paper flex flex-col gap-5 px-6 py-6 sm:px-8" aria-labelledby="chapter-{chapter.id}">
					<header>
						<p class="text-sm uppercase tracking-widest opacity-60">Chapter {index + 1}</p>
						<h2 id="chapter-{chapter.id}" class="text-3xl font-bold">{chapter.name}</h2>
						<p class="opacity-70">{names(chapter.team)}</p>
					</header>

					<div class="flex flex-col gap-3 text-lg">
						{#each paragraphs(chapter.intro) as paragraph, i (i)}
							<p>{paragraph}</p>
						{/each}
					</div>

					{#if settingsStore.testMode}
						<div class="flex flex-col gap-2 border-t-2 border-dashed border-[#2b2b3a]/40 pt-4">
							<p class="text-sm uppercase tracking-widest opacity-60">Scenes (test mode)</p>
							<ol class="flex list-decimal flex-col gap-1 pl-6 text-lg">
								{#each chapter.scenes as scene (scene.id)}
									<li>
										<a
											class="underline decoration-2 underline-offset-4 hover:opacity-60"
											href={sceneUrl({ campaign: campaign.id, scene: scene.id })}
										>
											{scene.name}
										</a>
										<span class="opacity-70">· {names(scene.characters)}</span>
									</li>
								{/each}
							</ol>
						</div>
					{/if}
				</section>
			{/each}
		{/if}
	</div>
</main>

<style>
	.action {
		padding: 4px 18px;
		font-size: 1.15rem;
		white-space: nowrap;
		border: 2px solid #2b2b3a;
		border-radius: 12px 6px 14px 5px / 6px 14px 5px 12px;
	}
	.action.start {
		padding: 8px 32px;
		font-size: 1.5rem;
		font-weight: 700;
	}
	.action:hover {
		background: rgba(31, 42, 92, 0.08);
	}
</style>
