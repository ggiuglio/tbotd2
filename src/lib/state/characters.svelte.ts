import type { Character } from '$lib/engine/types';
import { characters as initialCharacters } from '$lib/mocks/characters';

// Every character on the map, the dead included
class CharactersStore {
	current = $state.raw<Character[]>(initialCharacters);

	find(id: string | undefined): Character | undefined {
		return this.current.find((c) => c.id === id);
	}

	// Replaces the character with the same id
	update(character: Character) {
		this.current = this.current.map((c) => (c.id === character.id ? character : c));
	}
}

export const charactersStore = new CharactersStore();
