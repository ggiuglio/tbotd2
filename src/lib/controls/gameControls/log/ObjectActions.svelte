<script lang="ts">
	import { untrack } from 'svelte';
	import type { MapObject } from '$lib/engine/types';
	import { logStore } from './store.svelte';
	import { movementAvailable } from '$lib/rules/move';
	import {
		doObjectAction,
		inReach,
		inspect,
		open,
		searchForTraps,
		type ObjectResult
	} from '$lib/rules/objects';
	import { animationStore } from '$lib/state/animation.svelte';
	import { charactersStore } from '$lib/state/characters.svelte';
	import { apply, game } from '$lib/state/game';
	import { mapStore } from '$lib/state/map.svelte';
	import { panelsStore } from '$lib/state/panels.svelte';
	import { turnsStore } from '$lib/state/turns.svelte';
	import { walkTo } from '$lib/state/walk';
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

	type Action = (character: Character, object: MapObject) => ObjectResult;

	// What to do with the object once the character has walked up to it
	let pending: { characterId: string; objectId: string; action: Action; then?: () => void } | undefined;

	// Runs the rule and keeps its result; then() follows when it was carried out. Out of reach with movement
	// left, the character first walks up to the object and the rule runs on arrival, see the effect below
	function run(action: Action, then?: () => void) {
		if (!character || !object || !canAct) return;
		if (!inReach(character, object) && movementAvailable(game(), character) > 0) {
			const sighting = { description: object.description, point: object.center, object };
			if (walkTo(character, object.center, sighting)) {
				pending = { characterId: character.id, objectId: object.id, action, then };
			}
			return;
		}
		carryOut(character, object, action, then);
	}

	function carryOut(character: Character, object: MapObject, action: Action, then?: () => void) {
		const { state, done } = action(character, object);
		apply(state);
		if (done) then?.();
	}

	// The walk is over: what was asked is done, unless the character fell on the way or stopped short of the object
	$effect(() => {
		if (animationStore.current || !pending) return;
		const { characterId, objectId, action, then } = pending;
		pending = undefined;
		untrack(() => {
			const walker = charactersStore.find(characterId);
			const target = mapStore.current.objects.find((o) => o.id === objectId);
			if (!walker || walker.dead || !target || turnsStore.activeId !== walker.id) return;
			if (inReach(walker, target)) carryOut(walker, target, action, then);
		});
	});

	function opening() {
		const id = object?.id;
		run((c, o) => open(game(), c, o), () => id && panelsStore.openContainer(id));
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
