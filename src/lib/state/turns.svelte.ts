import type { Character } from '$lib/engine/types';
import { activeId, startTurns, type TurnState } from '$lib/rules/turns';
import { charactersStore } from './characters.svelte';

// Whose turn it is, the time left to them, and the opportunity attacks made this round
class TurnsStore {
	current = $state.raw<TurnState>(startTurns(charactersStore.current));

	// The id of the character whose turn it is
	get activeId(): string | undefined {
		return activeId(this.current);
	}

	// The PG shown in the panels: the one whose turn it is, or during NPC turns the last PG who acted.
	// Found by walking back through the turn order from the active character
	get currentCharacter(): Character | undefined {
		const { order, current } = this.current;
		for (let i = 0; i < order.length; i++) {
			const character = charactersStore.find(order[(current - i + order.length) % order.length]);
			if (character?.type === 'PG') return character;
		}
		return undefined;
	}
}

export const turnsStore = new TurnsStore();
