<script lang="ts">
	import { logStore } from './store.svelte';
	import { searchBody } from '$lib/rules/loot';
	import { animationStore } from '$lib/state/animation.svelte';
	import { charactersStore } from '$lib/state/characters.svelte';
	import { apply, game } from '$lib/state/game';
	import { panelsStore } from '$lib/state/panels.svelte';
	import { turnsStore } from '$lib/state/turns.svelte';
	import { reachCharacter } from '$lib/state/walk';

	// The body last looked at, at the bottom of the log: searching it shows what it has on it
	// next to the character's inventory

	let examination = $derived(logStore.examination);
	let character = $derived(charactersStore.find(examination?.characterId));
	let body = $derived(
		examination?.kind === 'body' ? charactersStore.find(examination.id) : undefined
	);

	// Only on the character's own turn, and not while someone is walking
	let canAct = $derived(
		character !== undefined && turnsStore.activeId === character.id && !animationStore.current
	);

	function searching() {
		if (!character || !body || !canAct) return;
		// Walking up to it first when it is out of reach: see reachAndDo()
		reachCharacter(character, body, (walker, target) => {
			const { state, done } = searchBody(game(), walker, target);
			apply(state);
			if (done) panelsStore.openBody(target.id);
		});
	}
</script>

{#if character && body}
	<div class="flex flex-wrap gap-x-4 pl-4" class:muted={!canAct}>
		<button class="option" disabled={!canAct} onclick={searching}>› Search the body</button>
	</div>
{/if}

<style>
	.option {
		color: #8a3b12;
		text-align: left;
	}
	.option:hover:not(:disabled) {
		text-decoration: underline;
	}
	.muted {
		opacity: 0.4;
	}
</style>
