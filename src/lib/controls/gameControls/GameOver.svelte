<script lang="ts">
	import { goto } from '$app/navigation';
	import { findScene } from '$lib/campaign/campaigns';
	import { savesStore } from '$lib/state/saves.svelte';
	import { playingScene, restartGame } from '$lib/state/level';

	// Shown over the game when every party member is dead: the level is lost, and can be started again from its
	// beginning (the scene of a campaign being played, or else free play), or a saved game loaded from the menu,
	// which stays within reach: this lies over the map but under the controls

	// The title of the scene being played: there is none in free play
	const sceneTitle = (() => {
		const ref = playingScene();
		return ref && findScene(ref)?.scene.name;
	})();

	// The page follows ?map=: the game is already in place, so nothing is loaded again
	function restart() {
		goto(`?map=${encodeURIComponent(restartGame())}`);
	}
</script>

<div class="pointer-events-auto fixed inset-0 z-[15] flex items-center justify-center bg-[#2b2b3a]/60 p-4">
	<div class="paper ink flex w-full max-w-md flex-col items-center gap-5 px-8 py-8 text-center" role="alertdialog" aria-modal="true" aria-labelledby="game-over-title">
		<h2 id="game-over-title" class="text-4xl font-bold">You failed</h2>
		<p class="text-lg">
			{sceneTitle ? `Nobody is left alive to finish “${sceneTitle}”.` : 'Nobody in the party is left alive.'}
		</p>
		<!-- svelte-ignore a11y_autofocus -->
		<button class="restart" autofocus onclick={restart}>Restart the level</button>
		{#if savesStore.list.length > 0}
			<p class="text-sm opacity-60">Or load a saved game from the menu.</p>
		{/if}
	</div>
</div>

<style>
	.restart {
		padding: 8px 28px;
		font-size: 1.4rem;
		font-weight: 700;
		border: 2px solid #2b2b3a;
		border-radius: 12px 6px 14px 5px / 6px 14px 5px 12px;
	}
	.restart:hover {
		background: rgba(31, 42, 92, 0.08);
	}
</style>
