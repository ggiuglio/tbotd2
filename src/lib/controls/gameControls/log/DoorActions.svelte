<script lang="ts">
	import { untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { doorDescription } from '$lib/engine/sight';
	import type { Character, Door } from '$lib/engine/types';
	import { logStore } from './store.svelte';
	import {
		breakDoor,
		closeDoor,
		inReachOfDoor,
		keys,
		leaveThrough,
		openDoor,
		pickLock,
		unlockWithKey,
		type DoorResult
	} from '$lib/rules/doors';
	import { movementAvailable } from '$lib/rules/move';
	import { animationStore } from '$lib/state/animation.svelte';
	import { charactersStore } from '$lib/state/characters.svelte';
	import { dialogueStore } from '$lib/state/dialogue.svelte';
	import { apply, game } from '$lib/state/game';
	import { throughUrl } from '$lib/state/level';
	import { mapStore } from '$lib/state/map.svelte';
	import { turnsStore } from '$lib/state/turns.svelte';
	import { walkTo } from '$lib/state/walk';

	// The door last looked at, at the bottom of the log: open or close it, and when locked unlock it with
	// a key, pick the lock or break it down. The options follow the door's state as it changes.
	// A door that leads to another level is entered rather than opened, once it is not locked

	let examination = $derived(logStore.examination);
	let character = $derived(charactersStore.find(examination?.characterId));
	let door = $derived(
		examination?.kind === 'door'
			? mapStore.current.doors.find((d) => d.id === examination.id)
			: undefined
	);

	// Only on the character's own turn, and not while someone is walking
	let canAct = $derived(
		character !== undefined && turnsStore.activeId === character.id && !animationStore.current
	);

	type Action = (character: Character, door: Door) => void;

	// What to do with the door once the character has walked up to it
	let pending: { characterId: string; doorId: string; action: Action } | undefined;

	// Does it with the door. Out of reach with movement left, the character first walks up to the door
	// and it is done on arrival, see the effect below
	function act(action: Action) {
		if (!character || !door || !canAct) return;
		if (!inReachOfDoor(character, door) && movementAvailable(game(), character) > 0) {
			const middle = { x: (door.from.x + door.to.x) / 2, y: (door.from.y + door.to.y) / 2 };
			const sighting = { description: doorDescription(door), point: middle, door };
			if (walkTo(character, middle, sighting)) {
				pending = { characterId: character.id, doorId: door.id, action };
			}
			return;
		}
		action(character, door);
	}

	// The walk is over: what was asked is done, unless the character fell on the way or stopped short of the door
	$effect(() => {
		if (animationStore.current || !pending) return;
		const { characterId, doorId, action } = pending;
		pending = undefined;
		untrack(() => {
			const walker = charactersStore.find(characterId);
			const target = mapStore.current.doors.find((d) => d.id === doorId);
			if (!walker || walker.dead || !target || turnsStore.activeId !== walker.id) return;
			if (inReachOfDoor(walker, target)) action(walker, target);
		});
	});

	// Runs the rule and keeps its result
	function run(action: (character: Character, door: Door) => DoorResult) {
		act((c, d) => apply(action(c, d).state));
	}

	// The page loads the map in ?map=, see loadMap()
	function enter() {
		act((c, d) => {
			const { state, to } = leaveThrough(game(), c, d);
			apply(state);
			// Once what the party has to say on its way out is said
			if (to) dialogueStore.afterwards(() => goto(throughUrl(to, d.id)));
		});
	}
</script>

{#if character && door && (door.leadsTo || door.state !== 'broken')}
	<div class="flex flex-wrap gap-x-4 pl-4" class:muted={!canAct}>
		{#if door.leadsTo && door.state !== 'locked'}
			<button class="option" disabled={!canAct} onclick={enter}>› {door.passage ? 'Go on' : 'Enter'}</button>
		{:else if door.state === 'open'}
			<button class="option" disabled={!canAct} onclick={() => run((c, d) => closeDoor(game(), c, d))}>
				› Close
			</button>
		{:else if door.state === 'closed'}
			<button class="option" disabled={!canAct} onclick={() => run((c, d) => openDoor(game(), c, d))}>
				› Open
			</button>
		{:else}
			{#each door.noLock ? [] : keys(character) as key (key.id)}
				<button
					class="option"
					disabled={!canAct}
					onclick={() => run((c, d) => unlockWithKey(game(), c, d, key))}
				>
					› Unlock with {key.name}
				</button>
			{/each}
			{#if !door.noLock}
				<button class="option" disabled={!canAct} onclick={() => run((c, d) => pickLock(game(), c, d))}>
					› Pick the lock
				</button>
			{/if}
			<button class="option" disabled={!canAct} onclick={() => run((c, d) => breakDoor(game(), c, d))}>
				› {door.noLock ? 'Force it open' : 'Break it down'}
			</button>
		{/if}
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
