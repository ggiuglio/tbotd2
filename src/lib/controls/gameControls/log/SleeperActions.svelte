<script lang="ts">
	import { untrack } from 'svelte';
	import { logStore } from './store.svelte';
	import { movementAvailable } from '$lib/rules/move';
	import { canWake, wake } from '$lib/rules/sleep';
	import { animationStore } from '$lib/state/animation.svelte';
	import { charactersStore } from '$lib/state/characters.svelte';
	import { apply, game } from '$lib/state/game';
	import { turnsStore } from '$lib/state/turns.svelte';
	import { walkTo } from '$lib/state/walk';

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

	// Who is to be woken once the character has walked up
	let pending: { characterId: string; sleeperId: string } | undefined;

	// Too far away with movement left, the character first walks up to the sleeper and wakes it on arrival
	function waking() {
		if (!character || !sleeper || !canAct) return;
		if (!canWake(character, sleeper) && movementAvailable(game(), character) > 0) {
			const sighting = { description: sleeper.name, point: sleeper.position, character: sleeper };
			if (walkTo(character, sleeper.position, sighting)) {
				pending = { characterId: character.id, sleeperId: sleeper.id };
			}
			return;
		}
		apply(wake(game(), character, sleeper).state);
	}

	// The walk is over: the sleeper is woken, unless the character fell on the way or stopped short
	$effect(() => {
		if (animationStore.current || !pending) return;
		const { characterId, sleeperId } = pending;
		pending = undefined;
		untrack(() => {
			const walker = charactersStore.find(characterId);
			const target = charactersStore.find(sleeperId);
			if (!walker || walker.dead || !target || turnsStore.activeId !== walker.id) return;
			if (canWake(walker, target)) apply(wake(game(), walker, target).state);
		});
	});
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
