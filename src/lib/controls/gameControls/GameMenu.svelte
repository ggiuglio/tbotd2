<script lang="ts">
	import { goto } from '$app/navigation';
	import { area } from '$lib/level/levels';
	import { findScene } from '$lib/campaign/campaigns';
	import { playingScene, restartGame, snapshot } from '$lib/state/level';
	import { savesStore, type SavedGame } from '$lib/state/saves.svelte';
	import { INTERACTIONS, settingsStore } from '$lib/state/settings.svelte';

	// The game menu: a button in the top left corner opens a dialog in the middle of the view, which offers to save
	// the game (as a new save or over an old one), load a save, change the settings, restart from the beginning (of the
	// scene played, if any), or go to the campaigns. Each is shown in that same dialog, with a way back to the options

	let {
		canSave
	}: {
		// Saving waits for a quiet moment: a party member's turn, with nobody walking
		canSave: boolean;
	} = $props();

	// What the dialog shows: the options, or one of them; null while it is closed
	let dialog = $state<'menu' | 'save' | 'load' | 'settings' | 'restart' | null>(null);
	let name = $state('');
	let failed = $state(false);
	// The save about to be deleted, asked about once more
	let deleting = $state<string | null>(null);

	let saves = $derived(savesStore.list);

	// The title of the scene of a campaign being played, read when the dialog opens: there is none in free play
	let sceneTitle = $state<string | undefined>();

	// What a new save is called when no name is typed
	function defaultName(): string {
		const game = snapshot();
		return `${area(game.mapId).name}, round ${game.turns.round}`;
	}

	function show(which: 'menu' | 'save' | 'load' | 'settings' | 'restart') {
		name = '';
		failed = false;
		deleting = null;
		sceneTitle = (() => {
			const ref = playingScene();
			return ref && findScene(ref)?.scene.name;
		})();
		dialog = which;
	}

	function close() {
		dialog = null;
	}

	function save(over?: SavedGame) {
		const saved = savesStore.save(over ? over.name : name.trim() || defaultName(), over?.id);
		if (saved) close();
		else failed = true;
	}

	// The page follows ?map=: the game is already in place, so nothing is loaded again
	function showMap(id: string) {
		goto(`?map=${encodeURIComponent(id)}`);
	}

	function load(saved: SavedGame) {
		const id = savesStore.load(saved.id);
		if (id === undefined) return;
		close();
		showMap(id);
	}

	function restart() {
		close();
		showMap(restartGame());
	}

	function remove(saved: SavedGame) {
		if (deleting !== saved.id) {
			deleting = saved.id;
			return;
		}
		deleting = null;
		if (!savesStore.remove(saved.id)) failed = true;
	}

	function when(saved: SavedGame): string {
		return new Date(saved.savedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
	}

	function handleKey(event: KeyboardEvent) {
		if (event.key === 'Escape') close();
	}
</script>

<svelte:window onkeydown={handleKey} />

<!-- Placed by the page, in the top left corner -->
<nav class="paper ink pointer-events-auto w-max shrink-0 overflow-visible" aria-label="Game menu">
	<button
		class="icon-button"
		aria-label="Menu"
		aria-haspopup="dialog"
		aria-expanded={dialog !== null}
		class:selected={dialog !== null}
		onclick={() => show('menu')}
	>
		<!-- Three lines -->
		<svg viewBox="0 0 24 24">
			<path d="M4 7h16M4 12h16M4 17h16" />
		</svg>
	</button>
</nav>

{#if dialog}
	<div class="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#2b2b3a]/40 p-4">
		<!-- Anywhere outside the dialog closes it -->
		<button class="absolute inset-0 cursor-default" aria-label="Close" tabindex="-1" onclick={close}></button>
		<div
			class="paper ink relative flex max-h-full w-full flex-col {dialog === 'menu' ? 'max-w-xs' : 'max-w-lg'}"
			role="dialog"
			aria-modal="true"
			aria-labelledby="game-menu-title"
		>
			<header class="flex items-center gap-3 border-b-2 border-[#2b2b3a]/20 px-6 py-3">
				{#if dialog !== 'menu'}
					<button class="text-2xl leading-none hover:opacity-60" aria-label="Back to the menu" onclick={() => show('menu')}>
						‹
					</button>
				{/if}
				<h2 id="game-menu-title" class="flex-1 text-2xl font-bold">
					{dialog === 'menu'
						? 'Menu'
						: dialog === 'save'
							? 'Save the game'
							: dialog === 'load'
								? 'Load a game'
								: dialog === 'settings'
									? 'Settings'
									: 'Restart the game'}
				</h2>
				<button class="px-2 text-2xl leading-none hover:opacity-60" aria-label="Close" onclick={close}>×</button>
			</header>

			<div class="flex flex-col gap-4 overflow-y-auto px-6 py-4">
				{#if dialog === 'menu'}
					<div class="flex flex-col gap-3">
						<!-- svelte-ignore a11y_autofocus -->
						<button
							class="action option"
							disabled={!canSave}
							title={canSave ? undefined : "Wait for a party member's turn"}
							autofocus={canSave}
							onclick={() => show('save')}
						>
							Save
						</button>
						<button class="action option" onclick={() => show('load')}>Load</button>
						<button class="action option" onclick={() => show('settings')}>Settings</button>
						<a class="action option text-center" href="/campaigns">Campaigns</a>
						<button class="action option danger" onclick={() => show('restart')}>Restart</button>
					</div>
				{:else if dialog === 'settings'}
					<fieldset class="flex flex-col gap-2">
						<legend class="mb-2 font-bold">Acting on the map</legend>
						{#each INTERACTIONS as { key, label, hint } (key)}
							<label class="flex cursor-pointer items-baseline gap-3">
								<input
									type="radio"
									name="interaction"
									value={key}
									checked={settingsStore.interaction === key}
									onchange={() => (settingsStore.interaction = key)}
								/>
								<span>
									{label}
									<span class="block text-sm opacity-60">{hint}</span>
								</span>
							</label>
						{/each}
					</fieldset>
					<fieldset class="flex flex-col gap-2">
						<legend class="mb-2 font-bold">Testing</legend>
						<label class="flex cursor-pointer items-baseline gap-3">
							<input
								type="checkbox"
								checked={settingsStore.testMode}
								onchange={(event) => (settingsStore.testMode = event.currentTarget.checked)}
							/>
							<span>
								Test mode
								<span class="block text-sm opacity-60">A campaign lists all its scenes, each to be played straight away.</span>
							</span>
						</label>
					</fieldset>
				{:else if dialog === 'restart'}
					<p>
						{sceneTitle
							? `Start “${sceneTitle}” again from its beginning?`
							: 'Start again from the street with a fresh party?'}
						The game being played is lost unless it was saved.
					</p>
					<div class="flex justify-end gap-3">
						<button class="action" onclick={() => show('menu')}>Cancel</button>
						<button class="action danger" onclick={restart}>Restart</button>
					</div>
				{:else}
					{#if dialog === 'save'}
						<form
							class="flex gap-3"
							onsubmit={(event) => {
								event.preventDefault();
								save();
							}}
						>
							<!-- svelte-ignore a11y_autofocus -->
							<input
								class="name"
								bind:value={name}
								placeholder={defaultName()}
								maxlength="60"
								aria-label="Name of the new save"
								autofocus
							/>
							<button class="action" type="submit">Save as new</button>
						</form>
					{/if}

					{#if failed}
						<p class="text-[#8a1c1c]" role="alert">
							The browser refused to store the saves: its storage may be full or switched off.
						</p>
					{/if}

					{#if saves.length === 0}
						<p class="opacity-60">No saved games yet.</p>
					{:else}
						{#if dialog === 'save'}
							<p class="opacity-60">Or save over an old one:</p>
						{/if}
						<ul class="flex flex-col">
							{#each saves as saved (saved.id)}
								<li class="flex items-center gap-3 border-t-2 border-[#2b2b3a]/10 py-2 first:border-t-0">
									<div class="min-w-0 flex-1">
										<div class="truncate font-bold">{saved.name}</div>
										<div class="truncate text-sm opacity-60">
											{saved.mapName}, round {saved.round} · {when(saved)}
										</div>
									</div>
									{#if dialog === 'save'}
										<button class="action" onclick={() => save(saved)}>Overwrite</button>
									{:else}
										<button class="action" onclick={() => load(saved)}>Load</button>
									{/if}
									<button class="action danger" onclick={() => remove(saved)}>
										{deleting === saved.id ? 'Sure?' : 'Delete'}
									</button>
								</li>
							{/each}
						</ul>
					{/if}
				{/if}
			</div>
		</div>
	</div>
{/if}

<style>
	.name {
		min-width: 0;
		flex: 1;
		padding: 2px 10px;
		background: transparent;
		border-bottom: 2px solid rgba(43, 43, 58, 0.4);
	}
	.name:focus {
		outline: none;
		border-bottom-color: #1f2a5c;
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
	.action.danger {
		color: #8a1c1c;
		border-color: #8a1c1c;
	}
	.action.danger:hover:not(:disabled) {
		background: rgba(138, 28, 28, 0.08);
	}
</style>
