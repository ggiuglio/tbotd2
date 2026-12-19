<script lang="ts">
	import { MOOD_COLOR } from '$lib/engine/render';
	import type { Character } from '$lib/engine/types';
	import type { TurnState } from '$lib/rules/turns';

	let {
		turns,
		characters,
		canEndTurn,
		onendturn
	}: {
		turns: TurnState;
		characters: Character[];
		// Only a PG ends its own turn, and not while walking
		canEndTurn: boolean;
		onendturn: () => void;
	} = $props();

	// The acting character first, then the ones still to act this round, then next round's first ones.
	let upcoming = $derived(
		turns.order
			.map((_, i) => {
				const index = (turns.current + i) % turns.order.length;
				return {
					character: characters.find((c) => c.id === turns.order[index]),
					nextRound: i > 0 && index <= turns.current,
					acting: i === 0
				};
			})
			.filter(
				(u): u is { character: Character; nextRound: boolean; acting: boolean } =>
					u.character !== undefined
			)
	);
</script>

<!-- Placed by the page, under the game menu; it scrolls when the window is too short for the whole party -->
<section class="paper ink pointer-events-auto flex min-h-0 w-52 flex-col gap-2 overflow-y-auto p-2">
	<header class="flex items-center justify-between gap-2 px-1">
		<span class="font-bold">Round {turns.round}</span>
		<button class="end-turn" disabled={!canEndTurn} onclick={onendturn}>End turn</button>
	</header>
	<ol class="flex flex-col gap-1" aria-label="Turn order">
		{#each upcoming as { character, nextRound, acting }, i (character.id)}
			{#if nextRound && !upcoming[i - 1]?.nextRound}
				<li class="px-2 pt-1 text-xs text-neutral-500">Round {turns.round + 1}</li>
			{/if}
			<li
				class="flex items-center gap-2 rounded px-2 py-1 text-sm shadow-sm {acting
					? 'bg-amber-400 font-semibold text-neutral-900'
					: 'bg-white/90 text-neutral-700'}"
			>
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
