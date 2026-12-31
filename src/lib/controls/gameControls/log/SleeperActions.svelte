<script lang="ts">
	import { logStore } from './store.svelte';
	import { canWake, wake } from '$lib/rules/sleep';
	import { animationStore } from '$lib/state/animation.svelte';
	import { charactersStore } from '$lib/state/characters.svelte';
	import { apply, game } from '$lib/state/game';
	import { turnsStore } from '$lib/state/turns.svelte';
	import { reachCharacter } from '$lib/state/walk';

	// The sleeping character last looked at, at the bottom of the log: whoever stands next to it can wake it

	let examination = $derived(logStore.examination);
	let character = $derived(charactersStore.find(examination?.characterId));
	let sleeper = $derived(
		examination?.kind === 'sleeper' ? charactersStore.find(examination.id) : undefined
	);

	// Only on the character's own turn, and not while someone is walking
	let canAct = $derived(
		character !== undefined && turnsStore.activeId === character.id && !animationStore.current
	);

	// Too far away with movement left, the character first walks up to the sleeper: see reachAndDo()
	function waking() {
		if (!character || !sleeper || !canAct) return;
		reachCharacter(character, sleeper, (walker, target) => apply(wake(game(), walker, target).state), canWake);
	}
</script>

{#if character && sleeper?.asleep && !sleeper.dead}
	<div class="flex flex-wrap gap-x-4 pl-4" class:muted={!canAct}>
		<button class="option" disabled={!canAct} onclick={waking}>› Wake up</button>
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
