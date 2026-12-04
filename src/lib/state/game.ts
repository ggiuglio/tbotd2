import type { GameState } from '$lib/rules/game';
import { charactersStore } from './characters.svelte';
import { mapStore } from './map.svelte';
import { turnsStore } from './turns.svelte';

// The rules work on a plain GameState and return a new one: game() reads it from the stores,
// apply() writes the result back, which redraws whatever shows it
export function game(): GameState {
	return {
		map: mapStore.current,
		characters: charactersStore.current,
		turns: turnsStore.current
	};
}

export function apply(state: GameState) {
	mapStore.current = state.map;
	charactersStore.current = state.characters;
	turnsStore.current = state.turns;
}
