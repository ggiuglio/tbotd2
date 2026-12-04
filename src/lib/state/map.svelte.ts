import type { GameMap } from '$lib/engine/types';
import { map as initialMap } from '$lib/mocks/map';

// The map being played: containers change as they are opened and emptied
class MapStore {
	current = $state.raw<GameMap>(initialMap);
}

export const mapStore = new MapStore();
