<script lang="ts">
	import { goto } from '$app/navigation';
	import SettingsFields from '$lib/controls/gameControls/SettingsFields.svelte';
	import { savesStore, type SavedGame } from '$lib/state/saves.svelte';

	// The home page, shown when no map is chosen: the game's title and an owlbear sketched in pencil (one picture,
	// see scripts/draw-home.mjs) behind a menu to start a campaign, load a saved game or change the settings. Each shows in that same panel

	let view = $state<'menu' | 'load' | 'settings'>('menu');

	let saves = $derived(savesStore.list);

	// The page plays the map in ?map=: the saved game is already in place when it gets there
	function load(saved: SavedGame) {
		const id = savesStore.load(saved.id);
		if (id !== undefined) goto(`?map=${encodeURIComponent(id)}`);
	}

	function when(saved: SavedGame): string {
		return new Date(saved.savedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
	}
</script>

<svelte:head>
	<title>The bite of the dragon</title>
</svelte:head>

<main class="ink home flex min-h-screen flex-col justify-center px-6 py-10 sm:px-16">
	<!-- The title is lettered in the picture, top left: the menu sits under it -->
	<h1 class="sr-only">The bite of the dragon</h1>
	<nav
		class="paper mt-[22vh] flex max-h-[60vh] w-full flex-col {view === 'menu' ? 'max-w-xs' : 'max-w-lg'}"
		aria-label="Home menu"
	>
		<header class="flex items-center gap-3 border-b-2 border-[#2b2b3a]/20 px-6 py-3">
			{#if view !== 'menu'}
				<button class="text-2xl leading-none hover:opacity-60" aria-label="Back to the menu" onclick={() => (view = 'menu')}>
					‹
				</button>
			{/if}
			<h2 class="flex-1 text-2xl font-bold">
				{view === 'menu' ? 'Menu' : view === 'load' ? 'Load a game' : 'Settings'}
			</h2>
		</header>

		<div class="flex flex-col gap-4 overflow-y-auto px-6 py-4">
			{#if view === 'menu'}
				<div class="flex flex-col gap-3">
					<a class="action option text-center" href="/campaigns">Start a campaign</a>
					<button class="action option" disabled={saves.length === 0} onclick={() => (view = 'load')}>Load</button>
					<button class="action option" onclick={() => (view = 'settings')}>Settings</button>
				</div>
			{:else if view === 'settings'}
				<SettingsFields />
			{:else if saves.length === 0}
				<p class="opacity-60">No saved games yet.</p>
			{:else}
				<ul class="flex flex-col">
					{#each saves as saved (saved.id)}
						<li class="flex items-center gap-3 border-t-2 border-[#2b2b3a]/10 py-2 first:border-t-0">
							<div class="min-w-0 flex-1">
								<div class="truncate font-bold">{saved.name}</div>
								<div class="truncate text-sm opacity-60">
									{saved.mapName}, round {saved.round} · {when(saved)}
								</div>
							</div>
							<button class="action" onclick={() => load(saved)}>Load</button>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	</nav>
</main>

<style>
	/* The sketch fills the window, the owlbear kept in view on its right; the paper's colour shows while it loads */
	.home {
		background: #edeae3 url('/home/owlbear.svg') 72% center / cover no-repeat;
	}
	.action {
		padding: 2px 12px;
		white-space: nowrap;
		border: 2px solid #2b2b3a;
		border-radius: 12px 6px 14px 5px / 6px 14px 5px 12px;
	}
	.action.option {
		padding: 6px 12px;
		font-size: 1.15rem;
	}
	.action:disabled {
		opacity: 0.3;
		cursor: not-allowed;
	}
	.action:hover:not(:disabled) {
		background: rgba(31, 42, 92, 0.08);
	}
</style>
