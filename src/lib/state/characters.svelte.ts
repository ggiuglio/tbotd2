import type { Character } from '$lib/engine/types';
import { area, areaCharacters, startArea } from '$lib/level/levels';
import { FREE_PLAY, findScene } from '$lib/campaign/campaigns';

// Every character on the map, the dead included: the party, which starts as the one of free play and is kept
// from level to level, and the NPCs of the level played. See loadMap()
class CharactersStore {
	current = $state.raw<Character[]>(areaCharacters(area(startArea()), findScene(FREE_PLAY)!.characters));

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
