<script lang="ts">
	import { MOOD_COLOR } from '$lib/engine/render';
	import type { Character } from '$lib/engine/types';
	import { takesTurns, type TurnState } from '$lib/rules/turns';
	import { dialogueStore } from '$lib/state/dialogue.svelte';

	let {
		turns,
		characters,
		timed,
		canEndTurn,
		onendturn,
		canSelect,
		onselect
	}: {
		turns: TurnState;
		characters: Character[];
		// In combat, where turns and time count. Outside it there are no rounds and no turn to end:
		// the player picks the PG who acts by clicking it
		timed: boolean;
		// Only a PG ends its own turn, and not while walking
		canEndTurn: boolean;
		onendturn: () => void;
		// Not while walking
		canSelect: boolean;
		onselect: (id: string) => void;
	} = $props();

	// In combat the acting character first, then the ones still to act this round, then next round's first ones.
	// Outside combat the order stays put, so the list does not move under the mouse as another PG is picked
	let inPlay = $derived(characters.filter((c) => turns.order.includes(c.id)));

	let upcoming = $derived(
		turns.order
			.map((_, i) => {
				const index = timed ? (turns.current + i) % turns.order.length : i;
				return {
					character: characters.find((c) => c.id === turns.order[index]),
					nextRound: timed && i > 0 && index <= turns.current,
					acting: index === turns.current
				};
			})
			.filter(
				(u): u is { character: Character; nextRound: boolean; acting: boolean } =>
					u.character !== undefined
			)
			// Only those who take turns are listed: in combat the party and the NPCs with someone to fight, outside it the party
			.filter((u) => (timed ? takesTurns(u.character, inPlay) : u.character.type === 'PG'))
	);

	// While characters talk to each other (see dialogueStore) those who speak are all listed, the ones without a
	// turn after the others: their lines are balloons coming out of their rows, see Dialogue
	let listed = $derived([
		...upcoming,
		...dialogueStore.speakers
			.filter((id) => !upcoming.some((u) => u.character.id === id))
			.map((id) => characters.find((c) => c.id === id))
			.filter((c): c is Character => c !== undefined)
			.map((character) => ({ character, nextRound: false, acting: false }))
	]);
	let speaking = $derived(dialogueStore.current?.speaker.id);

	// The stealth state: time counts, but no enemy has noticed the party, so none is waiting for a turn
	let stealth = $derived(timed && upcoming.every((u) => u.character.type === 'PG'));
</script>

<!-- Placed by the page, under the game menu; it scrolls when the window is too short for the whole party -->
<section class="paper ink pointer-events-auto flex min-h-0 w-52 flex-col gap-2 overflow-y-auto p-2">
	<header class="flex items-center justify-between gap-2 px-1">
		{#if timed}
			<span class="font-bold leading-tight">
				Round {turns.round}
				{#if stealth}<span class="block text-xs font-normal text-green-700">Unnoticed</span>{/if}
			</span>
			<button class="end-turn" disabled={!canEndTurn} onclick={onendturn}>End turn</button>
		{:else}
			<span class="font-bold">Party</span>
		{/if}
	</header>
	<ol class="flex flex-col gap-1" aria-label="Turn order">
		{#each listed as { character, nextRound, acting }, i (character.id)}
			{#if nextRound && !listed[i - 1]?.nextRound}
				<li class="px-2 pt-1 text-xs text-neutral-500">Round {turns.round + 1}</li>
			{/if}
			{@const selectable = !timed && !acting && character.type === 'PG' && !character.dead}
			<li
				class="flex items-center gap-2 rounded px-2 py-1 text-sm shadow-sm {acting
					? 'bg-amber-400 font-semibold text-neutral-900'
					: 'bg-white/90 text-neutral-700'}"
				class:selectable
				class:speaking={speaking === character.id}
				data-speaker={character.id}
			>
				{#if selectable}
					<!-- Covers the whole row: the row itself is the button -->
					<button
						class="absolute inset-0 rounded"
						aria-label="Play {character.name}"
						disabled={!canSelect}
						onclick={() => onselect(character.id)}
					></button>
				{/if}
				{#if character.token}
					<img class="h-7 w-7 shrink-0 rounded-full" src={character.token} alt="" />
				{/if}
				<span class="grow truncate">{character.name}</span>
				<span
					class="text-xs {character.type === 'PG' ? 'text-blue-600' : 'text-red-600'}"
					style:color={character.mood && MOOD_COLOR[character.mood]}
					>{character.mood ?? character.type}</span
				>
			</li>
		{/each}
	</ol>
</section>

<style>
	.selectable {
		position: relative;
		cursor: pointer;
	}
	.speaking {
		outline: 2px solid #2b2b3a;
	}
	.selectable:hover:has(button:not(:disabled)) {
		background: #fde68a;
	}
	.selectable:has(button:disabled) {
		cursor: default;
	}
	.end-turn {
		padding: 2px 10px;
		font-size: 0.85rem;
		font-weight: 700;
		color: #fdf8e8;
		background: #1f2a5c;
		border-radius: 10px 4px 9px 5px / 5px 9px 4px 10px;
	}
	.end-turn:hover:not(:disabled) {
		background: #2c3a7a;
	}
	.end-turn:disabled {
		opacity: 0.35;
		cursor: not-allowed;
	}
</style>
