import type { Character } from '$lib/engine/types';
import { DEFAULT_LEVEL, level } from '$lib/mocks/levels';

// Every character on the map, the dead included. See loadLevel()
class CharactersStore {
	current = $state.raw<Character[]>(level(DEFAULT_LEVEL).characters);

	find(id: string | undefined): Character | undefined {
		return this.current.find((c) => c.id === id);
	}

	// Replaces the character with the same id
	update(character: Character) {
		this.current = this.current.map((c) => (c.id === character.id ? character : c));
	}
}

export const charactersStore = new CharactersStore();
