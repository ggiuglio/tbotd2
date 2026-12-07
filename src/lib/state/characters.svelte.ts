import type { Character } from '$lib/engine/types';
import { DEFAULT_LEVEL, level, levelCharacters } from '$lib/mocks/levels';
import { party } from '$lib/mocks/party';

// Every character on the map, the dead included: the party, which starts as the mocked one and is kept
// from level to level, and the NPCs of the level played. See loadLevel()
class CharactersStore {
	current = $state.raw<Character[]>(levelCharacters(level(DEFAULT_LEVEL), party));

	// The playing party, as it is now: what moves on to the next level
	get party(): Character[] {
		return this.current.filter((c) => c.type === 'PG');
	}

	// Everyone else: they stay in the level when the party leaves
	get npcs(): Character[] {
		return this.current.filter((c) => c.type !== 'PG');
	}

	find(id: string | undefined): Character | undefined {
		return this.current.find((c) => c.id === id);
	}

	// Replaces the character with the same id
	update(character: Character) {
		this.current = this.current.map((c) => (c.id === character.id ? character : c));
	}
}

export const charactersStore = new CharactersStore();
