<script lang="ts">
	import { goto } from '$app/navigation';
	import type { Character, Door } from '$lib/engine/types';
	import { logStore } from './store.svelte';
	import {
		breakDoor,
		closeDoor,
		keys,
		leaveThrough,
		openDoor,
		pickLock,
		unlockWithKey,
		type DoorResult
	} from '$lib/rules/doors';
	import { animationStore } from '$lib/state/animation.svelte';
	import { charactersStore } from '$lib/state/characters.svelte';
	import { apply, game } from '$lib/state/game';
	import { throughUrl } from '$lib/state/level';
	import { mapStore } from '$lib/state/map.svelte';
	import { turnsStore } from '$lib/state/turns.svelte';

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

	function run(action: (character: Character, door: Door) => DoorResult) {
		if (!character || !door || !canAct) return;
		apply(action(character, door).state);
	}

	// The page loads the map in ?map=, see loadMap()
	function enter() {
		if (!character || !door || !canAct) return;
		const level = leaveThrough(game(), character, door);
		if (level) goto(throughUrl(level, door.id));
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
