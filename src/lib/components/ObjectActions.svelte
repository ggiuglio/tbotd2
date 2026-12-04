<script lang="ts">
	import type { RoundObject } from '$lib/engine/types';
	import { logStore } from '$lib/log/store.svelte';
	import { doObjectAction, inspect, open, searchForTraps, type ObjectResult } from '$lib/rules/objects';
	import { animationStore } from '$lib/state/animation.svelte';
	import { charactersStore } from '$lib/state/characters.svelte';
	import { apply, game } from '$lib/state/game';
	import { mapStore } from '$lib/state/map.svelte';
	import { panelsStore } from '$lib/state/panels.svelte';
	import { turnsStore } from '$lib/state/turns.svelte';
	import type { Character } from '$lib/engine/types';

	// The object last looked at, at the bottom of the log: what the character can do with it.
	// Each option runs its rule; opening shows the contents next to the character's inventory

	let examination = $derived(logStore.examination);
	let character = $derived(charactersStore.find(examination?.characterId));
	let object = $derived(
		examination?.kind === 'object'
			? mapStore.current.objects.find((o) => o.id === examination.id)
			: undefined
	);

	// Only on the character's own turn, and not while someone is walking
	let canAct = $derived(
		character !== undefined && turnsStore.activeId === character.id && !animationStore.current
	);

	// Runs the rule and keeps its result; returns whether it was carried out
	function run(action: (character: Character, object: RoundObject) => ObjectResult): boolean {
		if (!character || !object || !canAct) return false;
		const { state, done } = action(character, object);
		apply(state);
		return done;
	}

	function opening() {
		if (object && run((c, o) => open(game(), c, o))) panelsStore.openContainer(object.id);
	}
</script>

{#if character && object}
	<div class="flex flex-wrap gap-x-4 pl-4" class:muted={!canAct}>
		<button class="option" disabled={!canAct} onclick={() => run((c, o) => searchForTraps(game(), c, o))}>
			› Search for traps
		</button>
		{#if object.openable}
			<button class="option" disabled={!canAct} onclick={opening}>› Open</button>
		{/if}
		<button class="option" disabled={!canAct} onclick={() => run((c, o) => inspect(game(), c, o))}>
			› Inspect
		</button>
		{#each object.actions ?? [] as action (action.id)}
			<button
				class="option"
				disabled={!canAct}
				onclick={() => run((c, o) => doObjectAction(game(), c, o, action))}
			>
				› {action.label}
			</button>
		{/each}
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
